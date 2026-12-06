import React from 'react';
import { GitCompareArrows, Check, Plus, User, Box } from 'lucide-react';
import type { DetectedObject } from '../types';
import type { Translations } from '../i18n';

interface DetectedObjectsStripProps {
  t: Translations;
  sceneSummary: string;
  objects: DetectedObject[];
  selectedObjectId: string | null;
  compareIds: string[];
  onSelectObject: (obj: DetectedObject) => void;
  onToggleCompare: (obj: DetectedObject) => void;
}

export const DetectedObjectsStrip: React.FC<DetectedObjectsStripProps> = ({
  t,
  sceneSummary,
  objects,
  selectedObjectId,
  compareIds,
  onSelectObject,
  onToggleCompare,
}) => {
  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0D1118]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#101520] px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-slate-100">{t.detectedItemsTitle}</h2>
          <p className="text-xs text-slate-400 mt-0.5 truncate">
            {sceneSummary ? sceneSummary : t.clickBoxHint}
          </p>
        </div>
        <span className="font-mono-tabular text-xs text-slate-400 whitespace-nowrap shrink-0">
          {objects.length} {objects.length === 1 ? t.itemSuffix : t.itemsSuffix}
        </span>
      </div>

      {objects.length === 0 ? (
        <div className="px-4 py-8 text-center">
          <p className="text-sm font-medium text-slate-300">{t.noObjectsYet}</p>
          <p className="text-xs text-slate-500 mt-1">{t.noObjectsHint}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-white/[0.06]">
          {objects.map((obj) => {
            const isSelected = obj.id === selectedObjectId;
            const isCompared = compareIds.includes(obj.id);
            const isHuman = obj.kind === 'human';
            const confidencePct = Math.round((obj.confidence || 0) * 100);

            return (
              <div
                key={obj.id}
                className={`flex items-center justify-between gap-3 px-4 py-3.5 transition-colors ${
                  isSelected
                    ? 'bg-sky-950/35'
                    : 'bg-[#0D1118] hover:bg-[#121823]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectObject(obj)}
                  className="min-w-0 flex-1 text-start cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
                >
                  <div className="flex items-center gap-2">
                    {isHuman ? (
                      <User className="h-3.5 w-3.5 shrink-0 text-violet-400" />
                    ) : (
                      <Box className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                    )}
                    <span
                      className={`truncate text-sm font-medium ${
                        isSelected ? 'text-sky-300' : 'text-slate-100'
                      }`}
                    >
                      {obj.label}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
                    <span>{isHuman ? t.kindHuman : t.kindObject}</span>
                    <span aria-hidden="true">·</span>
                    <span>{obj.category}</span>
                    {!isHuman && obj.estimatedPriceRange && obj.estimatedPriceRange !== '—' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular text-emerald-400">{obj.estimatedPriceRange}</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      {t.confidenceLabel} {confidencePct}%
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleCompare(obj)}
                  title={isCompared ? t.addedToCompare : t.addToCompare}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isCompared
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-white/[0.1] bg-[#080B10] text-slate-300 hover:border-white/[0.2] hover:text-white'
                  }`}
                >
                  {isCompared ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Plus className="h-3.5 w-3.5" />
                  )}
                  <GitCompareArrows className="h-3.5 w-3.5 hidden sm:inline" />
                  <span>{isCompared ? t.addedToCompare : t.addToCompare}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
