'use client';

import { Award, ListOrdered, Search, Trophy } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type ActiveTab = 'results' | 'clubs' | 'swimmers' | 'records';

interface NavigationTabsProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  brokenRecordsCount: number;
}

const TABS: { id: ActiveTab; label: string; shortLabel: string; icon: LucideIcon }[] = [
  {
    id: 'results',
    label: 'Resultados por Prueba',
    shortLabel: 'Pruebas',
    icon: ListOrdered,
  },
  {
    id: 'clubs',
    label: 'Tabla de Clubes',
    shortLabel: 'Clubes',
    icon: Trophy,
  },
  {
    id: 'swimmers',
    label: 'Buscador de Nadadores',
    shortLabel: 'Nadadores',
    icon: Search,
  },
  {
    id: 'records',
    label: 'Récords del Torneo',
    shortLabel: 'Récords',
    icon: Award,
  },
];

export function NavigationTabs({
  activeTab,
  onChangeTab,
  brokenRecordsCount,
}: NavigationTabsProps) {
  return (
    <nav
      aria-label="Secciones del torneo"
      className="no-print sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-md"
    >
      <div className="mx-auto max-w-6xl px-2 sm:px-6">
        <div className="grid grid-cols-4 gap-1 py-2 sm:flex sm:gap-2">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                className={`relative flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-xs font-semibold transition sm:flex-row sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm ${
                  isActive
                    ? 'bg-sky-950 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive ? 'text-cyan-300' : 'text-slate-400'
                  }`}
                />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="truncate text-[11px] sm:hidden">{tab.shortLabel}</span>

                {tab.id === 'records' && brokenRecordsCount > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-time ${
                      isActive
                        ? 'bg-cyan-400 text-slate-950'
                        : 'bg-cyan-100 text-cyan-800'
                    }`}
                  >
                    {brokenRecordsCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
