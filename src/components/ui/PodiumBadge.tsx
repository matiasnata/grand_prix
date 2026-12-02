import { Medal } from 'lucide-react';

interface PodiumBadgeProps {
  rank: number | null;
  isTie?: boolean;
  isExhibition?: boolean;
  status?: string;
}

export function PodiumBadge({
  rank,
  isTie,
  isExhibition,
  status,
}: PodiumBadgeProps) {
  if (isExhibition) {
    return (
      <span className="inline-flex items-center justify-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 tabular-time">
        EXH
      </span>
    );
  }

  if (rank === null) {
    return (
      <span className="inline-flex items-center justify-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500 tabular-time">
        {status && status !== 'OK' ? status : '—'}
      </span>
    );
  }

  if (rank === 1) {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800 ring-1 ring-amber-300 tabular-time"
        title="1° Puesto (Oro)"
      >
        <Medal className="h-3.5 w-3.5 text-amber-600" />
        {isTie ? '1°=' : '1°'}
      </span>
    );
  }

  if (rank === 2) {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-700 ring-1 ring-slate-300 tabular-time"
        title="2° Puesto (Plata)"
      >
        <Medal className="h-3.5 w-3.5 text-slate-500" />
        {isTie ? '2°=' : '2°'}
      </span>
    );
  }

  if (rank === 3) {
    return (
      <span
        className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-orange-800 ring-1 ring-orange-300 tabular-time"
        title="3° Puesto (Bronce)"
      >
        <Medal className="h-3.5 w-3.5 text-orange-600" />
        {isTie ? '3°=' : '3°'}
      </span>
    );
  }

  return (
    <span className="inline-flex min-w-[2.2rem] items-center justify-center font-semibold text-slate-600 tabular-time">
      {isTie ? `${rank}°=` : `${rank}°`}
    </span>
  );
}
