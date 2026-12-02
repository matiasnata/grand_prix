'use client';

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import type { MeetData } from '@/types/meet';

interface ParseSummaryBannerProps {
  meet: MeetData;
}

export function ParseSummaryBanner({ meet }: ParseSummaryBannerProps) {
  const [showDetails, setShowDetails] = useState(false);
  const diagnostics = meet.diagnostics;

  if (!diagnostics) {
    return null;
  }

  const unparsedCount = diagnostics.unparsedLines.length;
  const formatLabel = diagnostics.format.toUpperCase();

  return (
    <div className="no-print rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {unparsedCount === 0 ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
          )}
          <span>
            Origen:{' '}
            <strong className="font-semibold text-slate-800">
              {meet.metadata.sourceFileName ?? 'Datos cargados'}
            </strong>{' '}
            ({formatLabel}) ·{' '}
            <strong className="font-semibold text-slate-800 tabular-time">
              {diagnostics.parsedResults}
            </strong>{' '}
            marcas procesadas
          </span>
          {diagnostics.format === 'sample' && (
            <span className="rounded-full bg-cyan-50 px-2 py-0.5 text-[11px] font-semibold text-cyan-800 ring-1 ring-cyan-200">
              Dataset de demostración
            </span>
          )}
        </div>

        {unparsedCount > 0 && (
          <button
            type="button"
            onClick={() => setShowDetails((prev) => !prev)}
            className="inline-flex items-center gap-1 font-semibold text-amber-700 hover:text-amber-900"
          >
            {unparsedCount} línea{unparsedCount === 1 ? '' : 's'} no reconocida
            {unparsedCount === 1 ? '' : 's'}
            {showDetails ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        )}
      </div>

      {showDetails && unparsedCount > 0 && (
        <div className="mt-2 max-h-40 overflow-y-auto rounded-lg bg-slate-50 p-2.5 font-mono text-[11px] text-slate-600">
          {diagnostics.unparsedLines.slice(0, 30).map((line, index) => (
            <div key={index} className="truncate py-0.5">
              {line}
            </div>
          ))}
          {unparsedCount > 30 && (
            <div className="pt-1 font-sans text-slate-400">
              ...y {unparsedCount - 30} líneas adicionales.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
