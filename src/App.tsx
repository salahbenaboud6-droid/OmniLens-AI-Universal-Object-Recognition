import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  ChatMessage,
  ComparisonMatrix,
  DetectedObject,
  DetectionResult,
  InputSourceMode,
  LanguageCode,
  ObjectInspection,
  SampleScene,
  WorkspaceTab,
} from './types';
import { SAMPLE_SCENES } from './scenes';
import { TRANSLATIONS } from './i18n';
import { VisionViewport } from './components/VisionViewport';
import { DetectedObjectsStrip } from './components/DetectedObjectsStrip';
import { InspectorPanel } from './components/InspectorPanel';
import {
  captureVideoFrame,
  EncodedFrame,
  encodeImageUrl,
  encodeUploadedFile,
} from './utils/imageUtils';
import { speakText } from './utils/speechUtils';

export default function App() {
  const [language, setLanguage] = useState<LanguageCode>('en');
  const t = TRANSLATIONS[language];
  const isRtl = language === 'ar';

  const [sourceMode, setSourceMode] = useState<InputSourceMode>('sample');
  const [activeSample, setActiveSample] = useState<SampleScene>(SAMPLE_SCENES[0]);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [uploadedFrame, setUploadedFrame] = useState<EncodedFrame | null>(null);

  // Camera state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraPaused, setCameraPaused] = useState(false);
  const [frozenFrameUrl, setFrozenFrameUrl] = useState<string | null>(null);
  const [frozenFrameEncoded, setFrozenFrameEncoded] = useState<EncodedFrame | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [autoScan, setAutoScan] = useState(false);

  // Overlay & detection state
  const [showBoxes, setShowBoxes] = useState(true);
  const [showOcrOverlay, setShowOcrOverlay] = useState(true);
  const [focusCategory, setFocusCategory] = useState('all');
  const [isScanning, setIsScanning] = useState(false);
  const isScanningRef = useRef(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [detection, setDetection] = useState<DetectionResult | null>(null);
  const [lastFrameEncoded, setLastFrameEncoded] = useState<EncodedFrame | null>(null);
  const detectionCacheRef = useRef<Map<string, DetectionResult>>(new Map());

  // Inspector state
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('inspect');
  const [selectedObject, setSelectedObject] = useState<DetectedObject | null>(null);
  const [inspection, setInspection] = useState<ObjectInspection | null>(null);
  const [isInspecting, setIsInspecting] = useState(false);
  const [inspectError, setInspectError] = useState<string | null>(null);
  const inspectionCacheRef = useRef<Map<string, ObjectInspection>>(new Map());

  // Comparison state
  const [compareList, setCompareList] = useState<DetectedObject[]>([]);
  const [comparisonMatrix, setComparisonMatrix] = useState<ComparisonMatrix | null>(null);
  const [isComparing, setIsComparing] = useState(false);
  const [compareError, setCompareError] = useState<string | null>(null);

  // Chat & Voice Assistant state
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatting, setIsChatting] = useState(false);
  const [autoSpeakReplies, setAutoSpeakReplies] = useState(false);

  const viewportSectionRef = useRef<HTMLDivElement | null>(null);
  const inspectorSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
    setCameraPaused(false);
    setFrozenFrameUrl(null);
    setFrozenFrameEncoded(null);
  }, []);

  const startCameraStream = useCallback(
    async (targetFacing: 'environment' | 'user' = facingMode) => {
      setCameraError(null);
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(t.cameraUnavailable);
        return;
      }
      stopCameraStream();
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: targetFacing },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
        streamRef.current = stream;
        setCameraActive(true);
        setCameraPaused(false);
        requestAnimationFrame(() => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : t.cameraPermissionDenied;
        setCameraError(msg);
        setCameraActive(false);
      }
    },
    [facingMode, stopCameraStream, t.cameraPermissionDenied, t.cameraUnavailable]
  );

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const getCurrentFrame = useCallback(async (): Promise<EncodedFrame | null> => {
    if (sourceMode === 'sample') {
      return encodeImageUrl(activeSample.imageUrl);
    }
    if (sourceMode === 'upload') {
      return uploadedFrame;
    }
    if (sourceMode === 'camera' && cameraActive) {
      if (cameraPaused && frozenFrameEncoded) {
        return frozenFrameEncoded;
      }
      if (videoRef.current && videoRef.current.readyState >= 2) {
        return captureVideoFrame(videoRef.current);
      }
    }
    return null;
  }, [sourceMode, activeSample.imageUrl, uploadedFrame, cameraActive, cameraPaused, frozenFrameEncoded]);

  const runDetection = useCallback(
    async (explicitFrame?: EncodedFrame, langOverride?: LanguageCode) => {
      if (isScanningRef.current) return;
      const targetLang = langOverride || language;
      setScanError(null);
      isScanningRef.current = true;
      setIsScanning(true);
      try {
        const frame = explicitFrame || (await getCurrentFrame());
        if (!frame) {
          return;
        }
        setLastFrameEncoded(frame);

        const cacheKey = `${targetLang}:${focusCategory}:${frame.base64.length}:${frame.base64.slice(0, 64)}`;
        const cached = detectionCacheRef.current.get(cacheKey);
        if (cached && sourceMode !== 'camera') {
          setDetection(cached);
          return;
        }

        const res = await fetch('/api/vision/detect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: frame.base64,
            mimeType: frame.mimeType,
            language: targetLang,
            focusCategory,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `HTTP ${res.status}`);
        }
        const result = data as DetectionResult;
        if (sourceMode !== 'camera') {
          detectionCacheRef.current.set(cacheKey, result);
        }
        setDetection(result);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Detection request failed';
        setScanError(msg);
      } finally {
        isScanningRef.current = false;
        setIsScanning(false);
      }
    },
    [focusCategory, getCurrentFrame, language, sourceMode]
  );

  // Run initial scan on the default sample scene once on mount
  const didInitialScanRef = useRef(false);
  useEffect(() => {
    if (!didInitialScanRef.current) {
      didInitialScanRef.current = true;
      runDetection();
    }
  }, [runDetection]);

  // Real-time continuous auto-scan when live camera is active
  useEffect(() => {
    if (sourceMode !== 'camera' || !cameraActive || cameraPaused || !autoScan) {
      return;
    }
    const initialTimer = setTimeout(() => {
      runDetection();
    }, 1000);
    const interval = setInterval(() => {
      if (!isScanningRef.current) {
        runDetection();
      }
    }, 8000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [sourceMode, cameraActive, cameraPaused, autoScan, runDetection]);

  const handleSourceModeChange = (mode: InputSourceMode) => {
    setSourceMode(mode);
    setScanError(null);
    setSelectedObject(null);
    setInspection(null);
    if (mode !== 'camera') {
      stopCameraStream();
    }
    if (mode === 'sample') {
      setTimeout(() => {
        encodeImageUrl(activeSample.imageUrl)
          .then((frame) => runDetection(frame))
          .catch(() => {});
      }, 0);
    } else if (mode === 'upload' && uploadedFrame) {
      runDetection(uploadedFrame);
    } else if (mode === 'camera') {
      setDetection(null);
    }
  };

  const handleSelectSample = async (sample: SampleScene) => {
    setActiveSample(sample);
    setSelectedObject(null);
    setInspection(null);
    try {
      const frame = await encodeImageUrl(sample.imageUrl);
      await runDetection(frame);
    } catch (err) {
      setScanError(err instanceof Error ? err.message : 'Failed to load sample scene');
    }
  };

  const handleFileUpload = async (file: File) => {
    setScanError(null);
    setSelectedObject(null);
    setInspection(null);
    try {
      const { previewUrl, frame } = await encodeUploadedFile(file);
      setUploadedPreviewUrl(previewUrl);
      setUploadedFrame(frame);
      setSourceMode('upload');
      await runDetection(frame);
    } catch (err) {
      setScanError(err instanceof Error ? err.message : 'Failed to process uploaded image');
    }
  };

  const handleFlipCamera = () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    startCameraStream(next);
  };

  const handleToggleFreeze = () => {
    if (!cameraActive) return;
    if (!cameraPaused && videoRef.current) {
      try {
        const frame = captureVideoFrame(videoRef.current);
        setFrozenFrameEncoded(frame);
        setFrozenFrameUrl(`data:${frame.mimeType};base64,${frame.base64}`);
        setCameraPaused(true);
      } catch {
        // Ignore if video not ready
      }
    } else {
      setCameraPaused(false);
      setFrozenFrameUrl(null);
      setFrozenFrameEncoded(null);
      requestAnimationFrame(() => {
        if (videoRef.current && streamRef.current) {
          videoRef.current.srcObject = streamRef.current;
        }
      });
    }
  };

  const inspectObject = useCallback(
    async (obj: DetectedObject, langOverride?: LanguageCode) => {
      const targetLang = langOverride || language;
      setSelectedObject(obj);
      setActiveTab('inspect');
      setInspectError(null);

      const cacheKey = `${targetLang}:${lastFrameEncoded?.base64.slice(0, 64) || activeSample.id}:${obj.id}:${obj.label}`;
      const cached = inspectionCacheRef.current.get(cacheKey);
      if (cached) {
        setInspection(cached);
        return;
      }

      setIsInspecting(true);
      try {
        const frame = lastFrameEncoded || (await getCurrentFrame());
        if (!frame) throw new Error('No active image frame available');

        const res = await fetch('/api/vision/inspect', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            imageBase64: frame.base64,
            mimeType: frame.mimeType,
            objectLabel: obj.label,
            box_2d: obj.box_2d,
            language: targetLang,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || `HTTP ${res.status}`);
        }
        const parsed = data as ObjectInspection;
        inspectionCacheRef.current.set(cacheKey, parsed);
        setInspection(parsed);
      } catch (err) {
        setInspectError(err instanceof Error ? err.message : 'Inspection failed');
      } finally {
        setIsInspecting(false);
      }
    },
    [activeSample.id, getCurrentFrame, language, lastFrameEncoded]
  );

  const handleToggleCompare = (obj: DetectedObject) => {
    setComparisonMatrix(null);
    setCompareList((prev) => {
      const exists = prev.some((item) => item.id === obj.id && item.label === obj.label);
      if (exists) {
        return prev.filter((item) => !(item.id === obj.id && item.label === obj.label));
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), obj];
      }
      return [...prev, obj];
    });
  };

  const handleRunComparison = async () => {
    if (compareList.length < 2) return;
    setCompareError(null);
    setIsComparing(true);
    try {
      const res = await fetch('/api/vision/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          objects: compareList.map((o) => ({
            label: o.label,
            category: o.category,
            estimatedPriceRange: o.estimatedPriceRange,
            quickNote: o.quickNote,
          })),
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      setComparisonMatrix(data as ComparisonMatrix);
    } catch (err) {
      setCompareError(err instanceof Error ? err.message : 'Comparison failed');
    } finally {
      setIsComparing(false);
    }
  };

  const handleSendChat = async (messageText: string) => {
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: messageText,
      timestamp: Date.now(),
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setIsChatting(true);

    try {
      const frame = lastFrameEncoded || (await getCurrentFrame());
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageText,
          language,
          imageBase64: frame?.base64,
          mimeType: frame?.mimeType,
          selectedObject: inspection || selectedObject,
          detectedObjects: detection?.objects || [],
          history: chatMessages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      const replyText = data.reply || '...';
      const botMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        role: 'model',
        text: replyText,
        timestamp: Date.now(),
      };
      setChatMessages((prev) => [...prev, botMsg]);
      if (autoSpeakReplies) {
        speakText(replyText, language);
      }
    } catch (err) {
      const errText = err instanceof Error ? err.message : 'Chat error';
      setChatMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'model',
          text: `${t.errorPrefix} ${errText}`,
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setIsChatting(false);
    }
  };

  const handleLanguageChange = (nextLang: LanguageCode) => {
    if (nextLang === language) return;
    setLanguage(nextLang);
    setComparisonMatrix(null);
    if (lastFrameEncoded) {
      runDetection(lastFrameEncoded, nextLang);
    }
    if (selectedObject) {
      inspectObject(selectedObject, nextLang);
    }
  };

  const jumpToTab = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    inspectorSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const compareIds = compareList.map((c) => c.id);

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="min-h-screen bg-[#0A0D12] text-slate-100">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="border-b border-slate-800/90 bg-[#0A0D12]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-8 px-6 py-4">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0"
          >
            {t.brandName}
          </a>

          {/* Zone 2: 4 single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
            <button
              type="button"
              onClick={() => viewportSectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.navLiveScanner}
            </button>
            <button
              type="button"
              onClick={() => jumpToTab('inspect')}
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.navInspector}
            </button>
            <button
              type="button"
              onClick={() => jumpToTab('compare')}
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.navCompare}
            </button>
            <button
              type="button"
              onClick={() => jumpToTab('assistant')}
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.navAssistant}
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => runDetection()}
              disabled={isScanning || (sourceMode === 'camera' && !cameraActive) || (sourceMode === 'upload' && !uploadedPreviewUrl)}
              className="rounded-md bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isScanning ? t.scanningLabel : t.primaryScanCta}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="mx-auto max-w-[1440px] px-6 py-6">
        {/* Workspace Hero & Multilingual Switcher Toolbar */}
        <div className="mb-6 flex flex-col gap-4 border-b border-slate-800/80 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-medium text-slate-400">{t.heroEyebrow}</p>
            <h1 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50 [text-wrap:balance]">
              {t.heroHeadline}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-400 max-w-2xl">
              {t.heroSubline}
            </p>
          </div>

          {/* Language Switcher (English / Français / العربية) */}
          <div
            role="group"
            aria-label="Language"
            className="inline-flex self-start lg:self-auto items-center gap-1 rounded-md border border-slate-800 bg-[#0F141D] p-1 shrink-0"
          >
            {(
              [
                { code: 'en', label: 'English' },
                { code: 'fr', label: 'Français' },
                { code: 'ar', label: 'العربية' },
              ] as const
            ).map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => handleLanguageChange(item.code)}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  language === item.code
                    ? 'bg-sky-500 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Inline error banner when API returns an error */}
        {scanError && (
          <div className="mb-5 flex items-center justify-between gap-4 border border-rose-500/40 bg-rose-950/30 px-4 py-3 text-xs text-rose-200">
            <span>
              {t.errorPrefix} {scanError}
            </span>
            <button
              type="button"
              onClick={() => setScanError(null)}
              className="text-rose-300 hover:text-white underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Primary 2-Column Optical Workbench */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Left Column: Camera/Image Viewport + Detected Items */}
          <div ref={viewportSectionRef} className="space-y-6 lg:col-span-7 xl:col-span-8">
            <VisionViewport
              t={t}
              language={language}
              sourceMode={sourceMode}
              onSourceModeChange={handleSourceModeChange}
              activeSample={activeSample}
              samples={SAMPLE_SCENES}
              onSelectSample={handleSelectSample}
              uploadedPreviewUrl={uploadedPreviewUrl}
              onFileUpload={handleFileUpload}
              videoRef={videoRef}
              cameraActive={cameraActive}
              cameraPaused={cameraPaused}
              frozenFrameUrl={frozenFrameUrl}
              cameraError={cameraError}
              onStartCamera={() => startCameraStream()}
              onStopCamera={stopCameraStream}
              onFlipCamera={handleFlipCamera}
              onToggleFreeze={handleToggleFreeze}
              autoScan={autoScan}
              onToggleAutoScan={() => setAutoScan((v) => !v)}
              isScanning={isScanning}
              onScanNow={() => runDetection()}
              objects={detection?.objects || []}
              ocrBlocks={detection?.ocrText || []}
              selectedObjectId={selectedObject?.id || null}
              compareIds={compareIds}
              onSelectObject={(obj) => inspectObject(obj)}
              showBoxes={showBoxes}
              onToggleBoxes={() => setShowBoxes((v) => !v)}
              showOcrOverlay={showOcrOverlay}
              onToggleOcrOverlay={() => setShowOcrOverlay((v) => !v)}
              focusCategory={focusCategory}
              onFocusCategoryChange={(cat) => {
                setFocusCategory(cat);
              }}
            />

            <DetectedObjectsStrip
              t={t}
              sceneSummary={detection?.sceneSummary || ''}
              objects={detection?.objects || []}
              selectedObjectId={selectedObject?.id || null}
              compareIds={compareIds}
              onSelectObject={(obj) => inspectObject(obj)}
              onToggleCompare={handleToggleCompare}
            />
          </div>

          {/* Right Column: Inspector, Comparison, Voice & AI Chat, OCR */}
          <div ref={inspectorSectionRef} className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-6">
            <InspectorPanel
              t={t}
              language={language}
              activeTab={activeTab}
              onTabChange={setActiveTab}
              selectedObject={selectedObject}
              inspection={inspection}
              isInspecting={isInspecting}
              inspectError={inspectError}
              compareList={compareList}
              onRemoveFromCompare={(id) =>
                setCompareList((prev) => prev.filter((item) => item.id !== id))
              }
              onClearCompare={() => {
                setCompareList([]);
                setComparisonMatrix(null);
              }}
              onRunComparison={handleRunComparison}
              comparisonMatrix={comparisonMatrix}
              isComparing={isComparing}
              compareError={compareError}
              ocrBlocks={detection?.ocrText || []}
              chatMessages={chatMessages}
              isChatting={isChatting}
              onSendChat={handleSendChat}
              autoSpeakReplies={autoSpeakReplies}
              onToggleAutoSpeakReplies={() => setAutoSpeakReplies((v) => !v)}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
