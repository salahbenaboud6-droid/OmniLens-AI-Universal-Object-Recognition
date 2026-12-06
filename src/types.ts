export type LanguageCode = 'en' | 'fr' | 'ar';

export type InputSourceMode = 'sample' | 'camera' | 'upload';

export type WorkspaceTab = 'inspect' | 'compare' | 'assistant' | 'ocr';

export type DetectionKind = 'object' | 'human';

export interface DetectedObject {
  id: string;
  label: string;
  kind: DetectionKind;
  category: string;
  confidence: number;
  box_2d: [number, number, number, number]; // [ymin, xmin, ymax, xmax] 0..1000
  quickNote: string;
  estimatedPriceRange: string;
}

export interface OcrBlock {
  text: string;
  context: string;
  box_2d: [number, number, number, number];
}

export interface DetectionResult {
  sceneSummary: string;
  objects: DetectedObject[];
  ocrText: OcrBlock[];
  timestamp: number;
}

export interface ObjectInspection {
  name: string;
  kind: DetectionKind;
  brandOrOrigin: string;
  category: string;
  overview: string;
  estimatedPrice: {
    formatted: string;
    tier: string;
    marketNote: string;
  };
  specifications: Array<{
    key: string;
    value: string;
  }>;
  ocrExtracted: string;
  careOrUsageTips: string[];
  similarAlternatives: Array<{
    name: string;
    estimatedPrice: string;
    differentiator: string;
  }>;
}

export interface ComparisonMatrix {
  title: string;
  summary: string;
  highlights: {
    bestValue: string;
    highestUtility: string;
    standoutFeature: string;
  };
  criteriaRows: Array<{
    criterion: string;
    values: string[];
  }>;
  recommendation: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface SampleScene {
  id: string;
  imageUrl: string;
  title: Record<LanguageCode, string>;
  subtitle: Record<LanguageCode, string>;
  focusHint: string;
}
