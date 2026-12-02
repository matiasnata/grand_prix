import { Sparkles } from 'lucide-react';
import type { ResultStatus } from '@/types/meet';

interface StatusBadgeProps {
  isRecordBroken: boolean;
  isExhibition: boolean;
  status: ResultStatus;
}

export function StatusBadge({
  isRecordBroken,
  isExhibition,
  status,
}: StatusBadgeProps) {
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {isRecordBroken && (
        <span
          className="inline-flex items-center gap-1 rounded-full bg-cyan-500 px-2 py-0.5 text-[11px] font-bold tracking-wide text-white shadow-xs"
          title="Nuevo Récord de Categoría"
        >
          <Sparkles className="h-3 w-3" />R
        </span>
      )}
      {isExhibition && (
        <span
          className="inline-flex items-center rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
          title="Exhibición / Fuera de puntaje"
        >
          x Exhib.
        </span>
      )}
      {status === 'DQ' && (
        <span className="inline-flex items-center rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700">
          DQ
        </span>
      )}
      {(status === 'NS' || status === 'DNF' || status === 'SCR') && (
        <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
          {status}
        </span>
      )}
    </span>
  );
}
