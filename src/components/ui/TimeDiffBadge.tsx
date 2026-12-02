import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { formatTimeDiff } from '@/lib/parser/timeUtils';

interface TimeDiffBadgeProps {
  diffCentiseconds: number | null;
}

export function TimeDiffBadge({ diffCentiseconds }: TimeDiffBadgeProps) {
  const formatted = formatTimeDiff(diffCentiseconds);

  if (!formatted || diffCentiseconds === null) {
    return <span className="text-xs text-slate-400 tabular-time">—</span>;
  }

  if (diffCentiseconds < 0) {
    return (
      <span
        className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 tabular-time"
        title="Mejoró su tiempo de sembrado"
      >
        <ArrowDownRight className="h-3.5 w-3.5" />
        {formatted}
      </span>
    );
  }

  if (diffCentiseconds > 0) {
    return (
      <span
        className="inline-flex items-center gap-0.5 rounded-full bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 tabular-time"
        title="Subió respecto a su tiempo de sembrado"
      >
        <ArrowUpRight className="h-3.5 w-3.5" />
        {formatted}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-0.5 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 tabular-time">
      <Minus className="h-3 w-3" />
      0.00s
    </span>
  );
}
