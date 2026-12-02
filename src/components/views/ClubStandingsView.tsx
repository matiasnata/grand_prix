'use client';

import { useMemo } from 'react';
import { ChevronRight, Medal, Trophy, Users } from 'lucide-react';
import { calculateClubStandings } from '@/lib/domain/clubStandings';
import { EmptyState } from '@/components/ui/EmptyState';
import { PodiumBadge } from '@/components/ui/PodiumBadge';
import type { MeetData } from '@/types/meet';

interface ClubStandingsViewProps {
  meet: MeetData;
  onSelectClub?: (clubName: string) => void;
}

export function ClubStandingsView({
  meet,
  onSelectClub,
}: ClubStandingsViewProps) {
  const standings = useMemo(() => calculateClubStandings(meet), [meet]);

  if (standings.length === 0) {
    return (
      <EmptyState
        icon={Trophy}
        title="Sin puntajes por equipos disponibles"
        description="El archivo cargado no contiene puntajes por club para calcular el ranking."
      />
    );
  }

  const maxPoints = Math.max(...standings.map((s) => s.points), 1);
  const topThree = standings.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Tarjetas de podio de clubes */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {topThree.map((club) => {
          const isLeader = club.position === 1;
          return (
            <div
              key={club.club}
              onClick={() => onSelectClub?.(club.club)}
              className={`group relative overflow-hidden rounded-2xl border p-5 transition ${
                onSelectClub ? 'cursor-pointer' : ''
              } ${
                isLeader
                  ? 'border-amber-300 bg-gradient-to-br from-amber-50 via-white to-cyan-50/40 shadow-sm hover:shadow-md'
                  : 'border-slate-200 bg-white shadow-xs hover:border-sky-300'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <PodiumBadge rank={club.position} />
                <span className="text-xs font-semibold text-slate-500">
                  {club.swimmerCount} nadadores
                </span>
              </div>

              <h3 className="mt-3 text-lg font-extrabold tracking-tight text-slate-900 group-hover:text-sky-800">
                {club.club}
              </h3>

              <div className="mt-4 flex items-baseline justify-between">
                <div>
                  <p className="text-3xl font-black text-sky-950 tabular-time">
                    {club.points}
                  </p>
                  <p className="text-xs font-medium text-slate-500">
                    puntos totales
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs font-bold tabular-time">
                  <span
                    className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-amber-800"
                    title="Medallas de Oro"
                  >
                    <Medal className="h-3 w-3 text-amber-600" />
                    {club.gold}
                  </span>
                  <span
                    className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2 py-0.5 text-slate-700"
                    title="Medallas de Plata"
                  >
                    <Medal className="h-3 w-3 text-slate-500" />
                    {club.silver}
                  </span>
                  <span
                    className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-orange-800"
                    title="Medallas de Bronce"
                  >
                    <Medal className="h-3 w-3 text-orange-600" />
                    {club.bronze}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Tabla completa de ranking por equipos */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-4 sm:px-6">
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              Tabla General de Clubes
            </h2>
            <p className="text-xs text-slate-500">
              Calculada automáticamente sumando los puntos oficiales de cada
              nadador (excluyendo exhibiciones).
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800 ring-1 ring-sky-200 tabular-time">
            <Users className="h-3.5 w-3.5" />
            {standings.length} clubes
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="w-16 px-4 py-3 text-center">Pos.</th>
                <th className="px-4 py-3">Club / Equipo</th>
                <th className="px-3 py-3 text-center text-amber-700">Oro</th>
                <th className="px-3 py-3 text-center text-slate-600">Plata</th>
                <th className="px-3 py-3 text-center text-orange-700">Bronce</th>
                <th className="hidden px-3 py-3 text-center sm:table-cell">
                  Medallas
                </th>
                <th className="hidden px-3 py-3 text-center md:table-cell">
                  Nadadores
                </th>
                <th className="px-4 py-3 text-right">Puntos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {standings.map((club) => {
                const barWidthPercent = Math.max(
                  Math.round((club.points / maxPoints) * 100),
                  4
                );
                return (
                  <tr
                    key={club.club}
                    onClick={() => onSelectClub?.(club.club)}
                    className={`transition ${
                      onSelectClub ? 'cursor-pointer hover:bg-sky-50/60' : ''
                    } ${club.position === 1 ? 'bg-amber-50/30' : 'bg-white'}`}
                  >
                    <td className="px-4 py-3 text-center">
                      <PodiumBadge rank={club.position} />
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900">
                          {club.club}
                        </span>
                        {onSelectClub && (
                          <ChevronRight className="no-print h-4 w-4 shrink-0 text-slate-300" />
                        )}
                      </div>
                      <div className="mt-1.5 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${
                            club.position === 1
                              ? 'bg-gradient-to-r from-amber-400 to-cyan-500'
                              : 'bg-sky-600'
                          }`}
                          style={{ width: `${barWidthPercent}%` }}
                        />
                      </div>
                    </td>

                    <td className="px-3 py-3 text-center font-bold text-amber-700 tabular-time">
                      {club.gold}
                    </td>
                    <td className="px-3 py-3 text-center font-bold text-slate-600 tabular-time">
                      {club.silver}
                    </td>
                    <td className="px-3 py-3 text-center font-bold text-orange-700 tabular-time">
                      {club.bronze}
                    </td>
                    <td className="hidden px-3 py-3 text-center font-semibold text-slate-700 tabular-time sm:table-cell">
                      {club.totalMedals}
                    </td>
                    <td className="hidden px-3 py-3 text-center text-slate-600 tabular-time md:table-cell">
                      {club.swimmerCount}
                    </td>
                    <td className="px-4 py-3 text-right text-base font-extrabold text-sky-950 tabular-time">
                      {club.points}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
