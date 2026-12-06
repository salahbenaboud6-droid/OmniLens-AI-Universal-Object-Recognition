import React, { useState, useRef, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Trash2,
  GitCompareArrows,
  ScanSearch,
  User,
  Box,
} from 'lucide-react';
import type {
  ChatMessage,
  ComparisonMatrix,
  DetectedObject,
  LanguageCode,
  ObjectInspection,
  OcrBlock,
  WorkspaceTab,
} from '../types';
import type { Translations } from '../i18n';
import {
  getSpeechLocale,
  isSpeechRecognitionSupported,
  speakText,
  stopSpeaking,
} from '../utils/speechUtils';

interface InspectorPanelProps {
  t: Translations;
  language: LanguageCode;
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  selectedObject: DetectedObject | null;
  inspection: ObjectInspection | null;
  isInspecting: boolean;
  inspectError: string | null;
  compareList: DetectedObject[];
  onRemoveFromCompare: (id: string) => void;
  onClearCompare: () => void;
  onRunComparison: () => void;
  comparisonMatrix: ComparisonMatrix | null;
  isComparing: boolean;
  compareError: string | null;
  ocrBlocks: OcrBlock[];
  chatMessages: ChatMessage[];
  isChatting: boolean;
  onSendChat: (text: string) => void;
  autoSpeakReplies: boolean;
  onToggleAutoSpeakReplies: () => void;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  t,
  language,
  activeTab,
  onTabChange,
  selectedObject,
  inspection,
  isInspecting,
  inspectError,
  compareList,
  onRemoveFromCompare,
  onClearCompare,
  onRunComparison,
  comparisonMatrix,
  isComparing,
  compareError,
  ocrBlocks,
  chatMessages,
  isChatting,
  onSendChat,
  autoSpeakReplies,
  onToggleAutoSpeakReplies,
}) => {
  const [chatInput, setChatInput] = useState('');
  const [isSpeakingAudio, setIsSpeakingAudio] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [copiedOcrIdx, setCopiedOcrIdx] = useState<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isChatting]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      recognitionRef.current?.stop();
    };
  }, []);

  const handleSpeakInspection = () => {
    if (!inspection) return;
    if (isSpeakingAudio) {
      stopSpeaking();
      setIsSpeakingAudio(false);
      return;
    }
    const pricePart =
      inspection.kind === 'object' && inspection.estimatedPrice?.formatted
        ? ` ${t.estimatedPriceTitle}: ${inspection.estimatedPrice.formatted}.`
        : '';
    const text = `${inspection.name}. ${inspection.overview}${pricePart}`;
    speakText(
      text,
      language,
      () => setIsSpeakingAudio(true),
      () => setIsSpeakingAudio(false)
    );
  };

  const handleVoiceInput = () => {
    setVoiceError(null);
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    if (!isSpeechRecognitionSupported()) {
      setVoiceError(t.voiceUnsupported);
      return;
    }

    const w = window as unknown as Record<string, new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: (event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
      onerror: (event: { error: string }) => void;
      onend: () => void;
      start: () => void;
      stop: () => void;
    }>;
    const SpeechRec = w.SpeechRecognition || w.webkitSpeechRecognition;
    const recognition = new SpeechRec();
    recognition.lang = getSpeechLocale(language);
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        onSendChat(transcript);
      }
    };
    recognition.onerror = (event) => {
      setVoiceError(event.error);
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatting) return;
    onSendChat(chatInput.trim());
    setChatInput('');
  };

  const handleCopyOcr = async (text: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedOcrIdx(idx);
      setTimeout(() => setCopiedOcrIdx(null), 1500);
    } catch {
      // Clipboard blocked in restricted frame
    }
  };

  const tabs: Array<{ id: WorkspaceTab; label: string; count?: number }> = [
    { id: 'inspect', label: t.tabInspect },
    { id: 'compare', label: t.tabCompare, count: compareList.length },
    { id: 'assistant', label: t.tabAssistant },
    { id: 'ocr', label: t.tabOcr, count: ocrBlocks.length },
  ];

  return (
    <aside className="flex h-full flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#0D1118] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]">
      {/* Segmented Navigation Tabs */}
      <div className="flex items-center gap-1 border-b border-white/[0.07] bg-[#101520] p-2 overflow-x-auto">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && tab.count > 0 && (
                <span className="font-mono-tabular text-[11px] text-sky-400">
                  ({tab.count})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Panel Body */}
      <div className="flex-1 overflow-y-auto p-5">
        {/* 1. INSPECTOR TAB */}
        {activeTab === 'inspect' && (
          <div>
            {!selectedObject && !isInspecting && (
              <div className="flex flex-col items-center justify-center py-14 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.07] bg-[#101520] text-slate-500">
                  <ScanSearch className="h-6 w-6" />
                </div>
                <h3 className="text-sm font-semibold text-slate-200">{t.inspectEmptyTitle}</h3>
                <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-400">
                  {t.inspectEmptyBody}
                </p>
              </div>
            )}

            {isInspecting && (
              <div className="space-y-4">
                <p className="text-xs font-medium text-sky-400">{t.inspectingLoading}</p>
                <div className="h-6 w-2/3 rounded-md bg-slate-800/70" />
                <div className="h-16 w-full rounded-md bg-slate-800/50" />
                <div className="h-24 w-full rounded-md bg-slate-800/50" />
                <div className="h-32 w-full rounded-md bg-slate-800/40" />
              </div>
            )}

            {inspectError && !isInspecting && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
                {t.errorPrefix} {inspectError}
              </div>
            )}

            {inspection && !isInspecting && (
              <div className="space-y-6">
                {/* Header & Speak button */}
                <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      {inspection.kind === 'human' ? (
                        <User className="h-4 w-4 text-violet-400 shrink-0" />
                      ) : (
                        <Box className="h-4 w-4 text-sky-400 shrink-0" />
                      )}
                      <h3 className="text-lg font-semibold text-slate-100 leading-snug">
                        {inspection.name}
                      </h3>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                      <span>{inspection.kind === 'human' ? t.kindHuman : t.kindObject}</span>
                      <span aria-hidden="true">·</span>
                      <span>{inspection.brandOrOrigin}</span>
                      <span aria-hidden="true">·</span>
                      <span>{inspection.category}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSpeakInspection}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#080B10] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-white/[0.2] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isSpeakingAudio ? (
                      <VolumeX className="h-3.5 w-3.5 text-amber-400" />
                    ) : (
                      <Volume2 className="h-3.5 w-3.5 text-sky-400" />
                    )}
                    <span>{isSpeakingAudio ? t.stopSpeaking : t.readAloud}</span>
                  </button>
                </div>

                {/* Overview */}
                <p className="text-sm leading-relaxed text-slate-300">{inspection.overview}</p>

                {/* Estimated Retail Price (for objects) */}
                {inspection.kind === 'object' && inspection.estimatedPrice?.formatted && (
                  <div className="rounded-lg border border-white/[0.07] bg-[#080B10] p-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs text-slate-400">{t.estimatedPriceTitle}</span>
                      <span className="text-xs text-slate-400">
                        {t.marketTierLabel}:{' '}
                        <strong className="text-slate-200 font-medium">{inspection.estimatedPrice.tier}</strong>
                      </span>
                    </div>
                    <div className="mt-1.5 font-mono-tabular text-2xl font-semibold text-emerald-400">
                      {inspection.estimatedPrice.formatted}
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{inspection.estimatedPrice.marketNote}</p>
                  </div>
                )}

                {/* OCR Extracted on Object */}
                {inspection.ocrExtracted && inspection.ocrExtracted.trim().length > 0 && (
                  <div className="border-t border-white/[0.07] pt-4">
                    <h4 className="text-xs font-semibold text-slate-300 mb-2">
                      {t.visibleTextTitle}
                    </h4>
                    <p className="rounded-lg font-mono-tabular text-xs text-amber-300 bg-[#080B10] border border-white/[0.07] p-3">
                      {inspection.ocrExtracted}
                    </p>
                  </div>
                )}

                {/* Technical Specifications Table */}
                {inspection.specifications.length > 0 && (
                  <div className="border-t border-white/[0.07] pt-4">
                    <h4 className="text-xs font-semibold text-slate-300 mb-3">
                      {t.specificationsTitle}
                    </h4>
                    <dl className="divide-y divide-white/[0.06] overflow-hidden rounded-lg border border-white/[0.07] bg-[#080B10]">
                      {inspection.specifications.map((spec, idx) => (
                        <div
                          key={idx}
                          className="flex items-baseline justify-between gap-4 px-3.5 py-2.5 text-xs"
                        >
                          <dt className="text-slate-400 shrink-0">{spec.key}</dt>
                          <dd className="text-end font-mono-tabular text-slate-200">{spec.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}

                {/* Practical Usage & Care Tips */}
                {inspection.careOrUsageTips.length > 0 && (
                  <div className="border-t border-white/[0.07] pt-4">
                    <h4 className="text-xs font-semibold text-slate-300 mb-2.5">
                      {t.careTipsTitle}
                    </h4>
                    <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
                      {inspection.careOrUsageTips.map((tip, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="font-mono-tabular text-sky-400">0{idx + 1}.</span>
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Comparable Alternatives */}
                {inspection.similarAlternatives.length > 0 && (
                  <div className="border-t border-white/[0.07] pt-4">
                    <h4 className="text-xs font-semibold text-slate-300 mb-3">
                      {t.alternativesTitle}
                    </h4>
                    <div className="divide-y divide-white/[0.06] overflow-hidden rounded-lg border border-white/[0.07] bg-[#080B10]">
                      {inspection.similarAlternatives.map((alt, idx) => (
                        <div key={idx} className="px-3.5 py-2.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-xs font-medium text-slate-200">{alt.name}</span>
                            <span className="font-mono-tabular text-xs text-emerald-400 shrink-0">
                              {alt.estimatedPrice}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-slate-400">{alt.differentiator}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 2. COMPARE TAB */}
        {activeTab === 'compare' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-100">{t.compareTitle}</h3>
              {compareList.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCompare}
                  className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{t.compareClearBtn}</span>
                </button>
              )}
            </div>

            {compareList.length === 0 ? (
              <div className="py-10 text-center">
                <GitCompareArrows className="mx-auto h-9 w-9 text-slate-600 mb-3" />
                <p className="text-sm font-medium text-slate-300">{t.compareEmptyTitle}</p>
                <p className="mt-1 text-xs text-slate-400 max-w-xs mx-auto">{t.compareEmptyBody}</p>
              </div>
            ) : (
              <>
                <div className="divide-y divide-white/[0.06] overflow-hidden rounded-lg border border-white/[0.07] bg-[#080B10]">
                  {compareList.map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-slate-200">{item.label}</p>
                        <p className="text-[11px] text-slate-400">
                          {item.category} · <span className="font-mono-tabular">{item.estimatedPriceRange}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveFromCompare(item.id)}
                        className="text-xs text-slate-400 hover:text-rose-400 whitespace-nowrap cursor-pointer"
                      >
                        {t.removeFromCompare}
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  disabled={compareList.length < 2 || isComparing}
                  onClick={onRunComparison}
                  className="w-full rounded-lg bg-sky-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {isComparing ? t.compareRunning : t.compareRunBtn}
                </button>
              </>
            )}

            {compareError && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-200">
                {t.errorPrefix} {compareError}
              </div>
            )}

            {comparisonMatrix && !isComparing && (
              <div className="space-y-4 border-t border-white/[0.07] pt-4">
                <div>
                  <h4 className="text-sm font-semibold text-slate-100">{comparisonMatrix.title}</h4>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">{comparisonMatrix.summary}</p>
                </div>

                <dl className="divide-y divide-white/[0.06] overflow-hidden rounded-lg border border-white/[0.07] bg-[#080B10] text-xs">
                  <div className="flex justify-between gap-3 px-3.5 py-2.5">
                    <dt className="text-slate-400">{t.compareBestValue}</dt>
                    <dd className="font-medium text-emerald-300 text-end">{comparisonMatrix.highlights.bestValue}</dd>
                  </div>
                  <div className="flex justify-between gap-3 px-3.5 py-2.5">
                    <dt className="text-slate-400">{t.compareHighestUtility}</dt>
                    <dd className="font-medium text-sky-300 text-end">{comparisonMatrix.highlights.highestUtility}</dd>
                  </div>
                  <div className="flex justify-between gap-3 px-3.5 py-2.5">
                    <dt className="text-slate-400">{t.compareStandout}</dt>
                    <dd className="font-medium text-amber-300 text-end">{comparisonMatrix.highlights.standoutFeature}</dd>
                  </div>
                </dl>

                <div className="overflow-x-auto rounded-lg border border-white/[0.07]">
                  <table className="w-full text-start text-xs">
                    <thead className="bg-[#080B10] text-slate-400 border-b border-white/[0.07]">
                      <tr>
                        <th className="px-3 py-2.5 font-medium text-start">Criterion</th>
                        {compareList.map((item) => (
                          <th key={item.id} className="px-3 py-2.5 font-medium text-slate-200 text-start">
                            {item.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] bg-[#0D1118]">
                      {comparisonMatrix.criteriaRows.map((row, idx) => (
                        <tr key={idx}>
                          <td className="px-3 py-2.5 font-medium text-slate-400 align-top">
                            {row.criterion}
                          </td>
                          {row.values.map((val, vIdx) => (
                            <td key={vIdx} className="px-3 py-2.5 text-slate-200 align-top">
                              {val}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="rounded-lg border border-white/[0.07] bg-[#080B10] p-3.5">
                  <h5 className="text-xs font-semibold text-slate-200 mb-1">{t.compareRecommendation}</h5>
                  <p className="text-xs leading-relaxed text-slate-300">{comparisonMatrix.recommendation}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. VOICE & AI CHAT ASSISTANT TAB */}
        {activeTab === 'assistant' && (
          <div className="flex h-full min-h-[420px] flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
                <h3 className="text-sm font-semibold text-slate-100">{t.assistantTitle}</h3>
                <button
                  type="button"
                  onClick={onToggleAutoSpeakReplies}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    autoSpeakReplies
                      ? 'border-sky-500/40 bg-sky-500/10 text-sky-300'
                      : 'border-white/[0.1] bg-[#080B10] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>{t.voiceAutoSpeak}</span>
                </button>
              </div>

              {chatMessages.length === 0 && (
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-slate-400">{t.assistantGreeting}</p>
                  <div className="flex flex-col gap-2">
                    {t.quickPrompts.map((promptText, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onSendChat(promptText)}
                        className="text-start rounded-lg border border-white/[0.07] bg-[#080B10] px-3 py-2.5 text-xs text-slate-300 hover:border-sky-500/50 hover:text-white transition-colors cursor-pointer"
                      >
                        {promptText}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-lg border p-3 text-xs leading-relaxed ${
                      msg.role === 'user'
                        ? 'border-sky-500/30 bg-sky-950/25 text-slate-100'
                        : 'border-white/[0.07] bg-[#080B10] text-slate-200'
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="font-medium">
                        {msg.role === 'user' ? 'You' : t.brandName}
                      </span>
                      {msg.role === 'model' && (
                        <button
                          type="button"
                          onClick={() => speakText(msg.text, language)}
                          aria-label={t.readAloud}
                          className="text-slate-400 hover:text-sky-300 cursor-pointer"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                  </div>
                ))}

                {isChatting && (
                  <div className="rounded-lg border border-white/[0.07] bg-[#080B10] p-3 text-xs text-sky-400">
                    {t.scanningLabel}
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            </div>

            <div className="space-y-2 border-t border-white/[0.07] pt-3">
              {voiceError && (
                <p className="text-[11px] text-amber-400">{voiceError}</p>
              )}
              <form onSubmit={handleChatSubmit} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleVoiceInput}
                  title={isListening ? t.voiceListening : t.voiceListen}
                  className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                    isListening
                      ? 'border-rose-500 bg-rose-500/20 text-rose-300'
                      : 'border-white/[0.1] bg-[#080B10] text-slate-300 hover:border-sky-400 hover:text-sky-300'
                  }`}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={isListening ? t.voiceListening : t.assistantPlaceholder}
                  className="h-9 min-w-0 flex-1 rounded-lg border border-white/[0.08] bg-[#080B10] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus-visible:outline-2 focus-visible:outline-sky-400"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || isChatting}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{t.assistantSend}</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* 4. OCR TEXT TAB */}
        {activeTab === 'ocr' && (
          <div className="space-y-4">
            {ocrBlocks.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm font-medium text-slate-300">{t.ocrEmptyTitle}</p>
                <p className="mt-1 text-xs text-slate-400 max-w-xs mx-auto">{t.ocrEmptyBody}</p>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.06] overflow-hidden rounded-lg border border-white/[0.07] bg-[#080B10]">
                {ocrBlocks.map((block, idx) => (
                  <div key={idx} className="p-3.5">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[11px] font-medium text-slate-400">{block.context}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyOcr(block.text, idx)}
                        className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:text-sky-300 cursor-pointer"
                      >
                        {copiedOcrIdx === idx ? (
                          <Check className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        <span>{copiedOcrIdx === idx ? t.ocrCopied : t.ocrCopy}</span>
                      </button>
                    </div>
                    <p className="font-mono-tabular text-xs text-slate-100 whitespace-pre-wrap">
                      {block.text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
