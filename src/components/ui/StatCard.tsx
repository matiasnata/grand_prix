import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent?: 'cyan' | 'blue' | 'amber' | 'emerald';
}

const ACCENT_STYLES: Record<NonNullable<StatCardProps['accent']>, string> = {
  cyan: 'bg-cyan-50 text-cyan-700 ring-cyan-200',
  blue: 'bg-blue-50 text-blue-700 ring-blue-200',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
};

export function StatCard({
  label,
  value,
  icon: Icon,
  accent = 'blue',
}: StatCardProps) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 shadow-xs">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 ${ACCENT_STYLES[accent]}`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-xs font-medium text-slate-500">{label}</p>
        <p className="text-xl font-bold text-slate-900 tabular-time">{value}</p>
      </div>
    </div>
  );
}
