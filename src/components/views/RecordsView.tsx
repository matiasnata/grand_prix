'use client';

import { useMemo, useState } from 'react';
import { Award, Search, Sparkles } from 'lucide-react';
import { normalizeSearchText } from '@/lib/domain/swimmerSearch';
import {
  getBrokenRecords,
  getTournamentRecords,
} from '@/lib/domain/tournamentRecords';
import { formatTimeDiff } from '@/lib/parser/timeUtils';
import { EmptyState } from '@/components/ui/EmptyState';
import type { GenderBranch, MeetData } from '@/types/meet';

interface RecordsViewProps {
  meet: MeetData;
}

export function RecordsView({ meet }: RecordsViewProps) {
  const [branchFilter, setBranchFilter] = useState<GenderBranch | 'Todas'>(
    'Todas'
  );
  const [query, setQuery] = useState('');

  const brokenRecords = useMemo(() => getBrokenRecords(meet), [meet]);
  const allRecords = useMemo(() => getTournamentRecords(meet), [meet]);

  const filteredRecords = useMemo(() => {
    const normQuery = normalizeSearchText(query);
    return allRecords.filter((entry) => {
      if (branchFilter !== 'Todas' && entry.branch !== branchFilter) {
        return false;
      }
      if (!normQuery) {
        return true;
      }
      const haystack = normalizeSearchText(
        `${entry.eventTitle} ${entry.ageGroup} ${entry.record?.holderName ?? ''} ${entry.record?.club ?? ''} ${entry.brokenBy.map((b) => `${b.swimmerName} ${b.club}`).join(' ')}`
      );
      return haystack.includes(normQuery);
    });
  }, [allRecords, branchFilter, query]);

  return (
    <div className="space-y-8">
      {/* Bloque 1: Récords batidos en la jornada */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500 text-white shadow-xs">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Récords Batidos en la Jornada
              </h2>
              <p className="text-xs text-slate-500">
                Marcas señalizadas con indicador &ldquo;R&rdquo; en el reporte
                oficial.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-bold text-cyan-900 tabular-time">
            {brokenRecords.length}{' '}
            {brokenRecords.length === 1 ? 'nuevo récord' : 'nuevos récords'}
          </span>
        </div>

        {brokenRecords.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-8 text-center text-sm text-slate-500">
            No se registraron récords batidos (&ldquo;R&rdquo;) en esta
            jornada.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {brokenRecords.map((item) => {
              const deltaText = formatTimeDiff(item.improvementCentiseconds);
              return (
                <article
                  key={item.id}
                  className="relative overflow-hidden rounded-2xl border border-cyan-200 bg-gradient-to-br from-white via-cyan-50/40 to-sky-50/70 p-5 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center rounded-md bg-sky-950 px-2.5 py-0.5 text-[11px] font-bold text-cyan-200">
                        {item.ageGroup}
                      </span>
                      <h3 className="mt-2 text-sm font-bold text-slate-800">
                        {item.eventTitle}
                      </h3>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        <Sparkles className="h-3 w-3" />
                        RÉCORD
                      </span>
                      <p className="mt-1.5 text-2xl font-black text-sky-950 tabular-time">
                        {item.result.finalTimeDisplay}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-cyan-200/70 pt-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {item.result.swimmerName}
                      </p>
                      <p className="text-xs font-medium text-sky-800">
                        {item.result.club}
                        {item.result.age !== null
                          ? ` · ${item.result.age} años`
                          : ''}
                      </p>
                    </div>

                    {item.previousRecord && (
                      <div className="text-right text-xs text-slate-600">
                        <p>
                          Anterior:{' '}
                          <strong className="font-bold text-slate-800 tabular-time">
                            {item.previousRecord.timeDisplay}
                          </strong>
                          {deltaText && (
                            <span className="ml-1.5 rounded-full bg-emerald-100 px-2 py-0.5 font-bold text-emerald-800 tabular-time">
                              {deltaText}
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {item.previousRecord.holderName} (
                          {item.previousRecord.club})
                        </p>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Bloque 2: Tabla completa de récords por categoría */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
              Marcas Récord por Categoría
            </h2>
            <p className="text-xs text-slate-500">
              Listado de marcas de referencia extraídas del reporte del torneo.
            </p>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filtrar prueba o titular..."
                className="w-48 rounded-lg border border-slate-300 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-800 outline-none focus:border-sky-500 focus:bg-white sm:w-56"
              />
            </div>

            <div className="inline-flex rounded-lg border border-slate-300 bg-slate-50 p-0.5 text-xs">
              {(['Todas', 'Hombres', 'Mujeres'] as const).map((branch) => (
                <button
                  key={branch}
                  type="button"
                  onClick={() => setBranchFilter(branch)}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    branchFilter === branch
                      ? 'bg-sky-950 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {branch}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Award}
              title="No se encontraron récords"
              description="No hay récords cargados que coincidan con el filtro seleccionado."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Prueba</th>
                  <th className="px-3 py-3">Categoría</th>
                  <th className="px-3 py-3 text-right">Marca</th>
                  <th className="px-3 py-3">Titular</th>
                  <th className="hidden px-3 py-3 md:table-cell">Club</th>
                  <th className="px-4 py-3 text-right">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((entry) => {
                  const latestBroken = entry.brokenBy[0];
                  return (
                    <tr
                      key={entry.id}
                      className={
                        latestBroken ? 'bg-cyan-50/50' : 'bg-white hover:bg-slate-50'
                      }
                    >
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {entry.eventTitle}
                      </td>
                      <td className="px-3 py-3">
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                          {entry.ageGroup}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-right font-extrabold text-sky-950 tabular-time">
                        {latestBroken
                          ? latestBroken.finalTimeDisplay
                          : (entry.record?.timeDisplay ?? '—')}
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-semibold text-slate-800">
                          {latestBroken
                            ? latestBroken.swimmerName
                            : (entry.record?.holderName ?? '—')}
                        </p>
                        <p className="text-xs text-slate-500 md:hidden">
                          {latestBroken
                            ? latestBroken.club
                            : (entry.record?.club ?? '')}
                        </p>
                      </td>
                      <td className="hidden px-3 py-3 text-slate-600 md:table-cell">
                        {latestBroken
                          ? latestBroken.club
                          : (entry.record?.club ?? '—')}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {latestBroken ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                            <Sparkles className="h-3 w-3" />
                            Batido hoy
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                            Vigente
                            {entry.record?.date ? ` (${entry.record.date})` : ''}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
