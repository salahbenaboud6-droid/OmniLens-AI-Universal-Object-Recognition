import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured. Please add your API key in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

type LanguageCode = 'en' | 'fr' | 'ar';

function languageInstruction(lang: LanguageCode): string {
  if (lang === 'fr') {
    return 'Respond strictly in natural, precise French.';
  }
  if (lang === 'ar') {
    return 'Respond strictly in clear, natural Modern Standard Arabic (العربية الفصحى).';
  }
  return 'Respond strictly in clear, precise English.';
}

function normalizeImageInput(rawBase64: string, fallbackMime = 'image/jpeg'): { data: string; mimeType: string } {
  const dataUrlMatch = rawBase64.match(/^data:([^;]+);base64,(.+)$/);
  if (dataUrlMatch) {
    return {
      mimeType: dataUrlMatch[1],
      data: dataUrlMatch[2],
    };
  }
  return {
    mimeType: fallbackMime,
    data: rawBase64,
  };
}

function parseJsonSafely<T>(rawText: string | undefined): T {
  const trimmed = (rawText ?? '{}').trim();
  const stripped = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(stripped || '{}') as T;
}

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.toLowerCase().includes('quota');
}

async function generateWithFallback(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI['models']['generateContent']>[0]
) {
  try {
    return await ai.models.generateContent({
      ...params,
      model: PRIMARY_MODEL,
    });
  } catch (err) {
    if (isQuotaError(err)) {
      const fallbackConfig = params.config ? { ...params.config } : undefined;
      if (fallbackConfig?.thinkingConfig) {
        fallbackConfig.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
      }
      return await ai.models.generateContent({
        ...params,
        model: FALLBACK_MODEL,
        config: fallbackConfig,
      });
    }
    throw err;
  }
}

function formatReadableError(err: unknown): { statusCode: number; message: string } {
  const raw = err instanceof Error ? err.message : 'Unexpected server error';
  let extractedMessage = raw;
  let statusCode = 500;

  try {
    const parsed = JSON.parse(raw) as { error?: { code?: number; message?: string; status?: string } };
    if (parsed?.error) {
      if (typeof parsed.error.code === 'number') statusCode = parsed.error.code;
      if (parsed.error.message) extractedMessage = parsed.error.message;
    }
  } catch {
    const match = raw.match(/\b(400|401|403|404|429|500|503)\b/);
    if (match) statusCode = Number(match[1]);
  }

  if (statusCode === 429 || extractedMessage.includes('RESOURCE_EXHAUSTED') || extractedMessage.toLowerCase().includes('quota')) {
    return {
      statusCode: 429,
      message:
        'Gemini API quota limit reached for the current free-tier key. Please wait before retrying or select a billing-enabled API key in Settings > Secrets.',
    };
  }

  if (statusCode === 403 || extractedMessage.includes('PERMISSION_DENIED') || extractedMessage.includes('API_KEY_INVALID')) {
    return {
      statusCode: 403,
      message: 'API key authentication failed. Please check or update your GEMINI_API_KEY in Settings > Secrets.',
    };
  }

  return {
    statusCode: statusCode >= 400 && statusCode < 600 ? statusCode : 500,
    message: extractedMessage.split('\n')[0].slice(0, 260),
  };
}

function handleApiError(res: express.Response, err: unknown) {
  console.error('[Vision API Error]', err);
  const { statusCode, message } = formatReadableError(err);
  res.status(statusCode).json({ error: message });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, model: PRIMARY_MODEL });
  });

  // 1. Real-time multi-object detection + OCR + open-vocabulary bounding boxes
  app.post('/api/vision/detect', async (req, res) => {
    try {
      const { imageBase64, mimeType, language = 'en', focusCategory = 'all' } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        language?: LanguageCode;
        focusCategory?: string;
      };

      if (!imageBase64) {
        res.status(400).json({ error: 'imageBase64 is required' });
        return;
      }

      const ai = getGeminiClient();
      const image = normalizeImageInput(imageBase64, mimeType || 'image/jpeg');
      const categoryFilterNote =
        focusCategory && focusCategory !== 'all'
          ? `Prioritize detecting objects related to "${focusCategory}", while still noting major foreground items.`
          : 'Detect all prominent foreground and midground objects across any domain (electronics, food, plants, furniture, vehicles, toys, books, tools, clothing, signage).';

      const prompt = [
        'Perform open-vocabulary real-time object detection and scene OCR on this image.',
        categoryFilterNote,
        'Return up to 12 distinct, well-localized objects with tight 2D bounding boxes in normalized 0..1000 coordinates [ymin, xmin, ymax, xmax].',
        'Also extract any clear visible text/labels/signs via OCR with their bounding boxes.',
        languageInstruction(language),
      ].join(' ');

      const response = await generateWithFallback(ai, {
        model: PRIMARY_MODEL,
        contents: {
          parts: [
            { inlineData: { mimeType: image.mimeType, data: image.data } },
            { text: prompt },
          ],
        },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sceneSummary: {
                type: Type.STRING,
                description: 'One concise sentence summarizing the scene in the requested language.',
              },
              objects: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    label: { type: Type.STRING, description: 'Specific object name (e.g., Aluminum Laptop, Croissant, Monstera Plant).' },
                    category: { type: Type.STRING, description: 'General category in the requested language.' },
                    confidence: { type: Type.NUMBER, description: 'Confidence score from 0.0 to 1.0.' },
                    box_2d: {
                      type: Type.ARRAY,
                      items: { type: Type.INTEGER },
                      description: 'Bounding box [ymin, xmin, ymax, xmax] normalized 0 to 1000.',
                    },
                    quickNote: { type: Type.STRING, description: 'Short 4-8 word visual descriptor.' },
                    estimatedPriceRange: { type: Type.STRING, description: 'Quick estimated market price range (e.g. "$900 - $1,400" or "$3 - $5").' },
                  },
                  required: ['id', 'label', 'category', 'confidence', 'box_2d', 'quickNote', 'estimatedPriceRange'],
                },
              },
              ocrText: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    text: { type: Type.STRING },
                    context: { type: Type.STRING, description: 'Where the text appears (e.g., Street Sign, Bottle Label, Book Spine).' },
                    box_2d: {
                      type: Type.ARRAY,
                      items: { type: Type.INTEGER },
                    },
                  },
                  required: ['text', 'context', 'box_2d'],
                },
              },
            },
            required: ['sceneSummary', 'objects', 'ocrText'],
          },
        },
      });

      const parsed = parseJsonSafely<Record<string, unknown>>(response.text);
      res.json({
        ...parsed,
        timestamp: Date.now(),
      });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 2. Deep inspection for a clicked bounding box object
  app.post('/api/vision/inspect', async (req, res) => {
    try {
      const { imageBase64, mimeType, objectLabel, box_2d, language = 'en' } = req.body as {
        imageBase64?: string;
        mimeType?: string;
        objectLabel?: string;
        box_2d?: number[];
        language?: LanguageCode;
      };

      if (!imageBase64 || !objectLabel) {
        res.status(400).json({ error: 'imageBase64 and objectLabel are required' });
        return;
      }

      const ai = getGeminiClient();
      const image = normalizeImageInput(imageBase64, mimeType || 'image/jpeg');
      const boxHint = box_2d && box_2d.length === 4 ? `located at normalized box [${box_2d.join(', ')}]` : '';

      const prompt = [
        `Inspect the specific object "${objectLabel}" ${boxHint} in this image.`,
        'Identify its likely make/model or species/type, material composition, technical or nutritional/botanical specifications, visible OCR markings, realistic retail market price range in USD, practical usage or care tips, and 3 comparable alternatives.',
        languageInstruction(language),
      ].join(' ');

      const response = await generateWithFallback(ai, {
        model: PRIMARY_MODEL,
        contents: {
          parts: [
            { inlineData: { mimeType: image.mimeType, data: image.data } },
            { text: prompt },
          ],
        },
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              brandOrOrigin: { type: Type.STRING },
              category: { type: Type.STRING },
              overview: { type: Type.STRING },
              estimatedPrice: {
                type: Type.OBJECT,
                properties: {
                  formatted: { type: Type.STRING },
                  tier: { type: Type.STRING },
                  marketNote: { type: Type.STRING },
                },
                required: ['formatted', 'tier', 'marketNote'],
              },
              specifications: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    key: { type: Type.STRING },
                    value: { type: Type.STRING },
                  },
                  required: ['key', 'value'],
                },
              },
              ocrExtracted: { type: Type.STRING, description: 'Any readable text/markings on this object, or empty string if none.' },
              careOrUsageTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              similarAlternatives: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    estimatedPrice: { type: Type.STRING },
                    differentiator: { type: Type.STRING },
                  },
                  required: ['name', 'estimatedPrice', 'differentiator'],
                },
              },
            },
            required: [
              'name',
              'brandOrOrigin',
              'category',
              'overview',
              'estimatedPrice',
              'specifications',
              'ocrExtracted',
              'careOrUsageTips',
              'similarAlternatives',
            ],
          },
        },
      });

      const parsed = parseJsonSafely<Record<string, unknown>>(response.text);
      res.json(parsed);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 3. Multi-object comparison matrix
  app.post('/api/vision/compare', async (req, res) => {
    try {
      const { objects, language = 'en' } = req.body as {
        objects?: Array<{
          label: string;
          category?: string;
          estimatedPriceRange?: string;
          quickNote?: string;
          specsSummary?: string;
        }>;
        language?: LanguageCode;
      };

      if (!objects || objects.length < 2) {
        res.status(400).json({ error: 'At least 2 objects are required for comparison' });
        return;
      }

      const ai = getGeminiClient();
      const objectsDescription = objects
        .map(
          (o, idx) =>
            `${idx + 1}. ${o.label} (Category: ${o.category || 'General'}, Est. Price: ${o.estimatedPriceRange || 'Unknown'}, Notes: ${o.quickNote || ''} ${o.specsSummary || ''})`
        )
        .join('\n');

      const prompt = [
        `Compare these ${objects.length} detected objects side-by-side for a buyer or researcher:\n${objectsDescription}`,
        'Provide a clear comparison matrix with 5-6 meaningful criteria (e.g., Typical Price, Primary Use Case, Material / Build, Key Advantage, Trade-off / Limitation, Sustainability / Maintenance).',
        'Ensure each row in criteriaRows has a "values" array with the exact same length and order as the input objects.',
        languageInstruction(language),
      ].join('\n');

      const response = await generateWithFallback(ai, {
        model: PRIMARY_MODEL,
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              highlights: {
                type: Type.OBJECT,
                properties: {
                  bestValue: { type: Type.STRING },
                  highestUtility: { type: Type.STRING },
                  standoutFeature: { type: Type.STRING },
                },
                required: ['bestValue', 'highestUtility', 'standoutFeature'],
              },
              criteriaRows: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    criterion: { type: Type.STRING },
                    values: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: ['criterion', 'values'],
                },
              },
              recommendation: { type: Type.STRING },
            },
            required: ['title', 'summary', 'highlights', 'criteriaRows', 'recommendation'],
          },
        },
      });

      const parsed = parseJsonSafely<Record<string, unknown>>(response.text);
      res.json(parsed);
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // 4. Multimodal AI Chat & Voice Assistant
  app.post('/api/chat', async (req, res) => {
    try {
      const {
        message,
        language = 'en',
        imageBase64,
        mimeType,
        selectedObject,
        detectedObjects,
        history = [],
      } = req.body as {
        message?: string;
        language?: LanguageCode;
        imageBase64?: string;
        mimeType?: string;
        selectedObject?: Record<string, unknown> | null;
        detectedObjects?: Array<{ label: string; category: string; estimatedPriceRange?: string }>;
        history?: Array<{ role: 'user' | 'model'; text: string }>;
      };

      if (!message?.trim()) {
        res.status(400).json({ error: 'message is required' });
        return;
      }

      const ai = getGeminiClient();

      const contextLines: string[] = [
        'You are OptiScan Assistant, an intelligent visual recognition and product specialist.',
        languageInstruction(language),
        'Be concise, helpful, factual, and avoid unnecessary markdown clutter so responses also sound natural when read aloud by the voice assistant.',
      ];

      if (detectedObjects && detectedObjects.length > 0) {
        contextLines.push(
          `Detected objects currently visible in frame: ${detectedObjects
            .map((o) => `${o.label} (${o.category}, ${o.estimatedPriceRange || 'n/a'})`)
            .join('; ')}.`
        );
      }

      if (selectedObject) {
        contextLines.push(`User currently has this object selected: ${JSON.stringify(selectedObject)}`);
      }

      const historyText = history
        .slice(-6)
        .map((h) => `${h.role === 'user' ? 'User' : 'Assistant'}: ${h.text}`)
        .join('\n');

      const userParts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
      if (imageBase64) {
        const image = normalizeImageInput(imageBase64, mimeType || 'image/jpeg');
        userParts.push({ inlineData: { mimeType: image.mimeType, data: image.data } });
      }
      userParts.push({
        text: historyText ? `Recent conversation:\n${historyText}\n\nUser question: ${message}` : message,
      });

      const response = await generateWithFallback(ai, {
        model: PRIMARY_MODEL,
        contents: { parts: userParts },
        config: {
          systemInstruction: contextLines.join('\n'),
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      res.json({
        reply: (response.text ?? '').trim(),
      });
    } catch (err) {
      handleApiError(res, err);
    }
  });

  // Vite dev middleware or static dist serving
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OptiScan Vision server listening on http://localhost:${PORT}`);
  });
}

startServer();
