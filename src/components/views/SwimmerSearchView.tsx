'use client';

import { useMemo } from 'react';
import { Medal, Search, Sparkles, UserRound, X } from 'lucide-react';
import {
  buildSwimmerProfiles,
  filterSwimmerProfiles,
  getAvailableClubs,
} from '@/lib/domain/swimmerSearch';
import { EmptyState } from '@/components/ui/EmptyState';
import { PodiumBadge } from '@/components/ui/PodiumBadge';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { TimeDiffBadge } from '@/components/ui/TimeDiffBadge';
import type { MeetData } from '@/types/meet';

interface SwimmerSearchViewProps {
  meet: MeetData;
  searchQuery: string;
  selectedClub: string;
  onChangeSearchQuery: (query: string) => void;
  onChangeSelectedClub: (club: string) => void;
}

export function SwimmerSearchView({
  meet,
  searchQuery,
  selectedClub,
  onChangeSearchQuery,
  onChangeSelectedClub,
}: SwimmerSearchViewProps) {
  const allProfiles = useMemo(() => buildSwimmerProfiles(meet), [meet]);
  const availableClubs = useMemo(() => getAvailableClubs(meet), [meet]);

  const filteredProfiles = useMemo(
    () => filterSwimmerProfiles(allProfiles, searchQuery, selectedClub),
    [allProfiles, searchQuery, selectedClub]
  );

  const hasFilter = searchQuery.trim().length > 0 || selectedClub !== 'todos';

  return (
    <div className="space-y-6">
      {/* Buscador y filtro de club */}
      <section className="no-print rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-7">
            <label
              htmlFor="swimmer-search-input"
              className="mb-1 block text-xs font-semibold text-slate-600"
            >
              Buscar por nombre o apellido
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="swimmer-search-input"
                type="text"
                value={searchQuery}
                onChange={(event) => onChangeSearchQuery(event.target.value)}
                placeholder="Ej. Martínez, Valentina, Gómez..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pr-9 pl-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onChangeSearchQuery('')}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
                  aria-label="Borrar búsqueda"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="md:col-span-5">
            <label
              htmlFor="swimmer-club-filter"
              className="mb-1 block text-xs font-semibold text-slate-600"
            >
              Filtrar por club
            </label>
            <select
              id="swimmer-club-filter"
              value={selectedClub}
              onChange={(event) => onChangeSelectedClub(event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20"
            >
              <option value="todos">
                Todos los clubes ({availableClubs.length})
              </option>
              {availableClubs.map((club) => (
                <option key={club} value={club}>
                  {club}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="tabular-time">
            Mostrando{' '}
            <strong className="font-semibold text-slate-800">
              {filteredProfiles.length}
            </strong>{' '}
            de {allProfiles.length} nadadores
          </span>
          {hasFilter && (
            <button
              type="button"
              onClick={() => {
                onChangeSearchQuery('');
                onChangeSelectedClub('todos');
              }}
              className="font-semibold text-sky-700 hover:underline"
            >
              Mostrar todos los nadadores
            </button>
          )}
        </div>
      </section>

      {/* Listado de perfiles de nadadores */}
      {filteredProfiles.length === 0 ? (
        <EmptyState
          icon={UserRound}
          title="No encontramos nadadores con ese criterio"
          description="Revisá la ortografía del apellido o probá quitando el filtro de club."
          actionLabel="Limpiar búsqueda"
          onAction={() => {
            onChangeSearchQuery('');
            onChangeSelectedClub('todos');
          }}
        />
      ) : (
        <div className="space-y-4">
          {filteredProfiles.map((profile) => (
            <article
              key={profile.key}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              {/* Encabezado del nadador */}
              <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/80 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">
                      {profile.name}
                    </h3>
                    {profile.age !== null && (
                      <span className="rounded-md bg-slate-200/80 px-2 py-0.5 text-xs font-semibold text-slate-700 tabular-time">
                        {profile.age} años
                      </span>
                    )}
                    {profile.recordsBroken > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-cyan-500 px-2.5 py-0.5 text-[11px] font-bold text-white">
                        <Sparkles className="h-3 w-3" />
                        {profile.recordsBroken}{' '}
                        {profile.recordsBroken === 1 ? 'Récord' : 'Récords'}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-sky-800">
                    {profile.club} · {profile.results.length}{' '}
                    {profile.results.length === 1
                      ? 'prueba nadada'
                      : 'pruebas nadadas'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {profile.gold > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800 tabular-time">
                      <Medal className="h-3.5 w-3.5 text-amber-600" />
                      {profile.gold}
                    </span>
                  )}
                  {profile.silver > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-1 text-xs font-bold text-slate-700 tabular-time">
                      <Medal className="h-3.5 w-3.5 text-slate-500" />
                      {profile.silver}
                    </span>
                  )}
                  {profile.bronze > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2.5 py-1 text-xs font-bold text-orange-800 tabular-time">
                      <Medal className="h-3.5 w-3.5 text-orange-600" />
                      {profile.bronze}
                    </span>
                  )}
                  <span className="rounded-xl bg-sky-950 px-3 py-1 text-xs font-bold text-white tabular-time">
                    {profile.totalPoints} pts
                  </span>
                </div>
              </div>

              {/* Pruebas del nadador */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
                  <thead className="bg-white text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                    <tr>
                      <th className="px-4 py-2">Prueba</th>
                      <th className="hidden px-3 py-2 sm:table-cell">
                        Categoría
                      </th>
                      <th className="px-3 py-2 text-center">Puesto</th>
                      <th className="px-3 py-2 text-right">Sembrado</th>
                      <th className="px-3 py-2 text-right">Final</th>
                      <th className="hidden px-3 py-2 text-right sm:table-cell">
                        Dif.
                      </th>
                      <th className="px-4 py-2 text-right">Pts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {profile.results.map((result) => (
                      <tr key={result.id} className="hover:bg-sky-50/40">
                        <td className="px-4 py-2.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-slate-800">
                              Ev. {result.eventNumber} · {result.eventName}
                            </span>
                            <StatusBadge
                              isRecordBroken={result.isRecordBroken}
                              isExhibition={result.isExhibition}
                              status={result.status}
                            />
                          </div>
                          <span className="text-xs text-slate-500 sm:hidden">
                            {result.branch} {result.category}
                          </span>
                        </td>
                        <td className="hidden px-3 py-2.5 text-xs text-slate-600 sm:table-cell">
                          {result.branch} {result.category}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <PodiumBadge
                            rank={result.rank}
                            isTie={result.isTie}
                            isExhibition={result.isExhibition}
                            status={result.status}
                          />
                        </td>
                        <td className="px-3 py-2.5 text-right text-xs text-slate-500 tabular-time sm:text-sm">
                          {result.seedTimeDisplay}
                        </td>
                        <td className="px-3 py-2.5 text-right font-bold text-slate-900 tabular-time">
                          {result.isExhibition
                            ? `x${result.finalTimeDisplay}`
                            : result.finalTimeDisplay}
                        </td>
                        <td className="hidden px-3 py-2.5 text-right sm:table-cell">
                          <TimeDiffBadge
                            diffCentiseconds={result.timeDiffCentiseconds}
                          />
                        </td>
                        <td className="px-4 py-2.5 text-right font-bold text-sky-900 tabular-time">
                          {result.points > 0 ? result.points : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
