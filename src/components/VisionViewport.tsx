import React, { useRef } from 'react';
import { motion } from 'motion/react';
import {
  Camera,
  CameraOff,
  Pause,
  Play,
  RefreshCw,
  Scan,
  Upload,
  Eye,
  FileText,
  Layers,
  User,
  Box,
} from 'lucide-react';
import type {
  DetectedObject,
  InputSourceMode,
  LanguageCode,
  OcrBlock,
  SampleScene,
} from '../types';
import type { Translations } from '../i18n';

interface VisionViewportProps {
  t: Translations;
  language: LanguageCode;
  sourceMode: InputSourceMode;
  onSourceModeChange: (mode: InputSourceMode) => void;
  activeSample: SampleScene;
  samples: SampleScene[];
  onSelectSample: (sample: SampleScene) => void;
  uploadedPreviewUrl: string | null;
  onFileUpload: (file: File) => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  cameraActive: boolean;
  cameraPaused: boolean;
  frozenFrameUrl: string | null;
  cameraError: string | null;
  onStartCamera: () => void;
  onStopCamera: () => void;
  onFlipCamera: () => void;
  onToggleFreeze: () => void;
  autoScan: boolean;
  onToggleAutoScan: () => void;
  isScanning: boolean;
  onScanNow: () => void;
  objects: DetectedObject[];
  ocrBlocks: OcrBlock[];
  selectedObjectId: string | null;
  compareIds: string[];
  onSelectObject: (obj: DetectedObject) => void;
  showBoxes: boolean;
  onToggleBoxes: () => void;
  showOcrOverlay: boolean;
  onToggleOcrOverlay: () => void;
  focusCategory: string;
  onFocusCategoryChange: (cat: string) => void;
}

export const VisionViewport: React.FC<VisionViewportProps> = ({
  t,
  language,
  sourceMode,
  onSourceModeChange,
  activeSample,
  samples,
  onSelectSample,
  uploadedPreviewUrl,
  onFileUpload,
  videoRef,
  cameraActive,
  cameraPaused,
  frozenFrameUrl,
  cameraError,
  onStartCamera,
  onStopCamera,
  onFlipCamera,
  onToggleFreeze,
  autoScan,
  onToggleAutoScan,
  isScanning,
  onScanNow,
  objects,
  ocrBlocks,
  selectedObjectId,
  compareIds,
  onSelectObject,
  showBoxes,
  onToggleBoxes,
  showOcrOverlay,
  onToggleOcrOverlay,
  focusCategory,
  onFocusCategoryChange,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onFileUpload(file);
    }
  };

  const renderBoundingOverlays = () => {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-lg">
        {/* OCR text bounding frames */}
        {showOcrOverlay &&
          ocrBlocks.map((block, idx) => {
            if (!block.box_2d || block.box_2d.length !== 4) return null;
            const [ymin, xmin, ymax, xmax] = block.box_2d;
            const top = Math.max(0, Math.min(97, ymin / 10));
            const left = Math.max(0, Math.min(97, xmin / 10));
            const height = Math.max(2, Math.min(100 - top, (ymax - ymin) / 10));
            const width = Math.max(2, Math.min(100 - left, (xmax - xmin) / 10));
            const labelInside = top < 7;

            return (
              <div
                key={`ocr-${idx}-${block.text.slice(0, 8)}`}
                style={{
                  top: `${top}%`,
                  left: `${left}%`,
                  width: `${width}%`,
                  height: `${height}%`,
                }}
                className="absolute border border-dashed border-amber-400/75 bg-amber-400/10"
              >
                <span
                  className={`absolute start-0 max-w-[190px] truncate rounded-sm bg-amber-950/90 px-1.5 py-0.5 font-mono-tabular text-[10px] text-amber-200 border border-amber-500/30 ${
                    labelInside ? 'top-1 ms-1' : '-top-5'
                  }`}
                >
                  {block.text}
                </span>
              </div>
            );
          })}

        {/* Clickable object & human bounding boxes */}
        {showBoxes &&
          objects.map((obj) => {
            if (!obj.box_2d || obj.box_2d.length !== 4) return null;
            const [ymin, xmin, ymax, xmax] = obj.box_2d;
            const top = Math.max(0, Math.min(96, ymin / 10));
            const left = Math.max(0, Math.min(96, xmin / 10));
            const height = Math.max(3, Math.min(100 - top, (ymax - ymin) / 10));
            const width = Math.max(3, Math.min(100 - left, (xmax - xmin) / 10));

            const isSelected = obj.id === selectedObjectId;
            const isCompared = compareIds.includes(obj.id);
            const isHuman = obj.kind === 'human';
            const confidencePct = Math.round((obj.confidence || 0) * 100);
            const labelInside = top < 8;

            const borderStyle = isSelected
              ? 'border-amber-400 bg-amber-400/15 shadow-[0_0_0_1px_rgba(251,191,36,0.4)]'
              : isCompared
                ? 'border-emerald-400 bg-emerald-400/10'
                : isHuman
                  ? 'border-violet-400/90 bg-violet-500/5 hover:border-violet-300 hover:bg-violet-400/15'
                  : 'border-sky-400/90 bg-sky-500/5 hover:border-sky-300 hover:bg-sky-400/15';

            const labelStyle = isSelected
              ? 'bg-amber-400 text-slate-950 border-amber-300'
              : isCompared
                ? 'bg-emerald-400 text-slate-950 border-emerald-300'
                : isHuman
                  ? 'bg-[#131024]/95 text-violet-100 border-violet-400/60'
                  : 'bg-[#09111E]/95 text-slate-100 border-sky-400/60';

            return (
              <motion.button
                key={obj.id}
                type="button"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onSelectObject(obj)}
                style={{
                  top: `${top}%`,
                  left: `${left}%`,
                  width: `${width}%`,
                  height: `${height}%`,
                }}
                aria-label={`${obj.label} (${confidencePct}%)`}
                className={`pointer-events-auto group absolute cursor-pointer rounded-sm border-[1.5px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 ${borderStyle}`}
              >
                {/* Precision corner reticles */}
                <span className="pointer-events-none absolute -top-0.5 -start-0.5 h-2.5 w-2.5 border-t-2 border-s-2 border-current" />
                <span className="pointer-events-none absolute -top-0.5 -end-0.5 h-2.5 w-2.5 border-t-2 border-e-2 border-current" />
                <span className="pointer-events-none absolute -bottom-0.5 -start-0.5 h-2.5 w-2.5 border-b-2 border-s-2 border-current" />
                <span className="pointer-events-none absolute -bottom-0.5 -end-0.5 h-2.5 w-2.5 border-b-2 border-e-2 border-current" />

                {/* Clean adaptive label */}
                <span
                  className={`absolute start-0 flex max-w-[230px] items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[11px] font-medium leading-tight whitespace-nowrap shadow-md ${labelStyle} ${
                    labelInside ? 'top-1.5 ms-1.5' : '-top-6'
                  }`}
                >
                  {isHuman ? (
                    <User className="h-3 w-3 shrink-0 opacity-90" />
                  ) : (
                    <Box className="h-3 w-3 shrink-0 opacity-80" />
                  )}
                  <span className="truncate">{obj.label}</span>
                  <span className="font-mono-tabular opacity-75">{confidencePct}%</span>
                </span>
              </motion.button>
            );
          })}
      </div>
    );
  };

  const staticImageSrc =
    sourceMode === 'sample'
      ? activeSample.imageUrl
      : sourceMode === 'upload'
        ? uploadedPreviewUrl
        : cameraPaused
          ? frozenFrameUrl
          : null;

  return (
    <section
      aria-label={t.navLiveScanner}
      className="flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#0D1118] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]"
    >
      {/* Top Source & Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] bg-[#101520] px-4 py-3">
        <div className="flex items-center gap-1 rounded-lg border border-white/[0.07] bg-[#080B10] p-1">
          {(
            [
              { mode: 'sample', label: t.sourceSamples },
              { mode: 'camera', label: t.sourceCamera },
              { mode: 'upload', label: t.sourceUpload },
            ] as const
          ).map((item) => (
            <button
              key={item.mode}
              type="button"
              onClick={() => onSourceModeChange(item.mode)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sourceMode === item.mode
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Detection Target & Overlay Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-white/[0.07] bg-[#080B10] px-2.5 py-1">
            <label htmlFor="focus-category" className="text-[11px] font-medium text-slate-400 whitespace-nowrap">
              {t.categoryFocusLabel}
            </label>
            <select
              id="focus-category"
              value={focusCategory}
              onChange={(e) => onFocusCategoryChange(e.target.value)}
              className="bg-transparent text-xs font-medium text-slate-100 focus:outline-none cursor-pointer"
            >
              {t.categories.map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-[#0D1118] text-slate-100">
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onToggleBoxes}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showBoxes
                ? 'border-sky-500/40 bg-sky-500/10 text-sky-300'
                : 'border-white/[0.07] bg-[#080B10] text-slate-400 hover:text-slate-200'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{t.overlayBoxes}</span>
          </button>

          <button
            type="button"
            onClick={onToggleOcrOverlay}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showOcrOverlay
                ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                : 'border-white/[0.07] bg-[#080B10] text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            <span>{t.overlayOcr}</span>
          </button>
        </div>
      </div>

      {/* Main Optical Stage */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="relative flex min-h-[380px] lg:min-h-[500px] w-full items-center justify-center bg-[#06080C] p-4 overflow-hidden"
      >
        {/* Subtle precision optical viewfinder framing corners */}
        <span className="pointer-events-none absolute top-3 start-3 h-4 w-4 border-t border-s border-slate-700/70" />
        <span className="pointer-events-none absolute top-3 end-3 h-4 w-4 border-t border-e border-slate-700/70" />
        <span className="pointer-events-none absolute bottom-3 start-3 h-4 w-4 border-b border-s border-slate-700/70" />
        <span className="pointer-events-none absolute bottom-3 end-3 h-4 w-4 border-b border-e border-slate-700/70" />

        {sourceMode === 'camera' && !cameraActive && (
          <div className="flex max-w-md flex-col items-center text-center p-6">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-white/[0.08] bg-[#101520] text-sky-400">
              <Camera className="h-6 w-6" />
            </div>
            <p className="text-sm text-slate-100 font-semibold mb-1.5">
              {cameraError ? cameraError : t.startCamera}
            </p>
            <p className="text-xs leading-relaxed text-slate-400 mb-6">
              {cameraError ? t.cameraPermissionDenied : t.heroSubline}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onStartCamera}
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Camera className="h-4 w-4" />
                <span>{t.startCamera}</span>
              </button>
              <button
                type="button"
                onClick={() => onSourceModeChange('sample')}
                className="inline-flex items-center gap-2 rounded-lg border border-white/[0.1] bg-[#121823] px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Layers className="h-4 w-4" />
                <span>{t.sourceSamples}</span>
              </button>
            </div>
          </div>
        )}

        {sourceMode === 'upload' && !uploadedPreviewUrl && (
          <div className="flex max-w-md flex-col items-center text-center p-8 rounded-xl border border-dashed border-slate-700/80 bg-[#0D1118]/80">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.08] bg-[#121823] text-sky-400">
              <Upload className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-slate-100 mb-1">{t.uploadPrompt}</p>
            <p className="text-xs text-slate-400 mb-5">{t.uploadHint}</p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors cursor-pointer"
            >
              {t.sourceUpload}
            </button>
          </div>
        )}

        {/* Active Video Stream — stays mounted while cameraActive to prevent stream drop/flicker */}
        {sourceMode === 'camera' && cameraActive && (
          <div className="relative inline-block max-w-full">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`block max-h-[500px] w-auto max-w-full rounded-lg border border-white/[0.08] object-contain ${
                cameraPaused && frozenFrameUrl ? 'invisible' : 'visible'
              }`}
            />
            {cameraPaused && frozenFrameUrl && (
              <img
                src={frozenFrameUrl}
                alt="Frozen camera frame"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full rounded-lg border border-white/[0.08] object-contain"
              />
            )}
            {renderBoundingOverlays()}
          </div>
        )}

        {/* Sample / Uploaded Image with pixel-locked bounding overlays */}
        {sourceMode !== 'camera' && staticImageSrc && (
          <div className="relative inline-block max-w-full">
            <img
              src={staticImageSrc}
              alt={sourceMode === 'sample' ? activeSample.title[language] : 'Analyzed frame'}
              referrerPolicy="no-referrer"
              className="block max-h-[500px] w-auto max-w-full rounded-lg border border-white/[0.08] object-contain"
            />
            {renderBoundingOverlays()}
          </div>
        )}

        {/* Compositor-only smooth scanning sweep bar */}
        {isScanning && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="pointer-events-none absolute inset-x-0 top-0 h-0.5 overflow-hidden bg-slate-800/70"
          >
            <motion.div
              className="h-full w-1/3 bg-gradient-to-r from-transparent via-sky-400 to-transparent"
              animate={{ x: ['-100%', '400%'] }}
              transition={{ duration: 1.25, repeat: Infinity, ease: 'linear' }}
            />
          </motion.div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFileUpload(file);
            e.target.value = '';
          }}
        />
      </div>

      {/* Curated Sample Scenes Thumbnail Bar when in Sample mode */}
      {sourceMode === 'sample' && (
        <div className="border-t border-white/[0.06] bg-[#0B0F16] px-4 py-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {samples.map((sample) => {
              const selected = activeSample.id === sample.id;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => onSelectSample(sample)}
                  className={`group flex items-center gap-2.5 rounded-lg border p-1.5 text-start transition-colors cursor-pointer ${
                    selected
                      ? 'border-sky-500/60 bg-sky-500/10'
                      : 'border-white/[0.07] bg-[#101520] hover:border-white/[0.15]'
                  }`}
                >
                  <img
                    src={sample.imageUrl}
                    alt={sample.title[language]}
                    referrerPolicy="no-referrer"
                    className="h-10 w-14 shrink-0 rounded object-cover border border-white/[0.06]"
                  />
                  <div className="min-w-0">
                    <p
                      className={`truncate text-xs font-medium ${
                        selected ? 'text-sky-200' : 'text-slate-200 group-hover:text-white'
                      }`}
                    >
                      {sample.title[language]}
                    </p>
                    <p className="truncate text-[10px] text-slate-400 mt-0.5">
                      {sample.subtitle[language].split('·')[0].trim()}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Viewport Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] bg-[#101520] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          {sourceMode === 'camera' && cameraActive && (
            <>
              <button
                type="button"
                onClick={onStopCamera}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#0A0D14] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <CameraOff className="h-3.5 w-3.5 text-rose-400" />
                <span>{t.stopCamera}</span>
              </button>
              <button
                type="button"
                onClick={onFlipCamera}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#0A0D14] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{t.flipCamera}</span>
              </button>
              <button
                type="button"
                onClick={onToggleFreeze}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#0A0D14] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {cameraPaused ? <Play className="h-3.5 w-3.5 text-emerald-400" /> : <Pause className="h-3.5 w-3.5" />}
                <span>{cameraPaused ? t.resumeFrame : t.freezeFrame}</span>
              </button>
              <button
                type="button"
                onClick={onToggleAutoScan}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  autoScan
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                    : 'border-white/[0.1] bg-[#0A0D14] text-slate-300 hover:bg-slate-800'
                }`}
              >
                <span>{autoScan ? t.autoScanOn : t.autoScanOff}</span>
              </button>
            </>
          )}

          {sourceMode === 'upload' && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#0A0D14] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{t.sourceUpload}</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onScanNow}
          disabled={isScanning || (sourceMode === 'camera' && !cameraActive) || (sourceMode === 'upload' && !uploadedPreviewUrl)}
          className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Scan className="h-4 w-4" />
          <span>{isScanning ? t.scanningLabel : t.detectObjectsNow}</span>
        </button>
      </div>
    </section>
  );
};
