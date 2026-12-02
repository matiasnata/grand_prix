'use client';

import { useMemo, useState } from 'react';
import { Award, Filter, RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  filterEvents,
  getAvailableCategories,
  getEventKey,
} from '@/lib/domain/filters';
import { EmptyState } from '@/components/ui/EmptyState';
import { PodiumBadge } from '@/components/ui/PodiumBadge';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { TimeDiffBadge } from '@/components/ui/TimeDiffBadge';
import type { GenderBranch, MeetData, SwimmerResult } from '@/types/meet';

interface EventResultsViewProps {
  meet: MeetData;
  onSelectSwimmer?: (swimmerName: string, club: string) => void;
}

const BRANCH_OPTIONS: (GenderBranch | 'Todas')[] = [
  'Todas',
  'Hombres',
  'Mujeres',
];

function getRowHighlightClass(result: SwimmerResult): string {
  if (result.isRecordBroken) {
    return 'bg-cyan-50/70 hover:bg-cyan-50';
  }
  if (result.isExhibition || result.status !== 'OK') {
    return 'bg-slate-50/70 text-slate-500 hover:bg-slate-100/70';
  }
  if (result.rank === 1) return 'bg-amber-50/60 hover:bg-amber-50';
  if (result.rank === 2) return 'bg-slate-50/90 hover:bg-slate-100/80';
  if (result.rank === 3) return 'bg-orange-50/50 hover:bg-orange-50/80';
  return 'bg-white hover:bg-sky-50/40';
}

export function EventResultsView({
  meet,
  onSelectSwimmer,
}: EventResultsViewProps) {
  const [selectedEventKey, setSelectedEventKey] = useState<string>('todos');
  const [selectedBranch, setSelectedBranch] = useState<GenderBranch | 'Todas'>(
    'Todas'
  );
  const [selectedCategory, setSelectedCategory] = useState<string>('todas');

  const availableCategories = useMemo(
    () =>
      getAvailableCategories(meet.events, selectedEventKey, selectedBranch),
    [meet.events, selectedEventKey, selectedBranch]
  );

  const effectiveCategory =
    selectedCategory !== 'todas' &&
    !availableCategories.includes(selectedCategory)
      ? 'todas'
      : selectedCategory;

  const filteredEvents = useMemo(
    () =>
      filterEvents(
        meet.events,
        selectedEventKey,
        selectedBranch,
        effectiveCategory
      ),
    [meet.events, selectedEventKey, selectedBranch, effectiveCategory]
  );

  const hasActiveFilters =
    selectedEventKey !== 'todos' ||
    selectedBranch !== 'Todas' ||
    effectiveCategory !== 'todas';

  const resetFilters = () => {
    setSelectedEventKey('todos');
    setSelectedBranch('Todas');
    setSelectedCategory('todas');
  };

  return (
    <div className="space-y-6">
      {/* Barra de filtros */}
      <section className="no-print rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <SlidersHorizontal className="h-4 w-4 text-sky-600" />
            Filtros de Pruebas
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-sky-700 transition hover:bg-sky-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Limpiar filtros
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Selector de Evento */}
          <div className="md:col-span-5">
            <label
              htmlFor="filter-event"
              className="mb-1 block text-xs font-semibold text-slate-600"
            >
              Prueba / Evento
            </label>
            <select
              id="filter-event"
              value={selectedEventKey}
              onChange={(event) => setSelectedEventKey(event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20"
            >
              <option value="todos">
                Todos los eventos ({meet.events.length})
              </option>
              {meet.events.map((ev) => {
                const key = getEventKey(ev);
                return (
                  <option key={key} value={key}>
                    {ev.title} ({ev.branch})
                  </option>
                );
              })}
            </select>
          </div>

          {/* Selector de Rama */}
          <div className="md:col-span-4">
            <span className="mb-1 block text-xs font-semibold text-slate-600">
              Rama
            </span>
            <div className="grid grid-cols-3 rounded-xl border border-slate-300 bg-slate-50 p-1">
              {BRANCH_OPTIONS.map((branch) => {
                const active = selectedBranch === branch;
                return (
                  <button
                    key={branch}
                    type="button"
                    onClick={() => setSelectedBranch(branch)}
                    className={`rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-sky-950 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {branch}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selector de Categoría */}
          <div className="md:col-span-3">
            <label
              htmlFor="filter-category"
              className="mb-1 block text-xs font-semibold text-slate-600"
            >
              Categoría de edad
            </label>
            <select
              id="filter-category"
              value={effectiveCategory}
              onChange={(event) => setSelectedCategory(event.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/20"
            >
              <option value="todas">Todas las categorías</option>
              {availableCategories.map((category) => (
                <option key={category} value={category}>
                  {category} años
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Resultados agrupados por Evento y Categoría */}
      {filteredEvents.length === 0 ? (
        <EmptyState
          icon={Filter}
          title="No hay resultados para esta combinación de filtros"
          description="Probá seleccionando otra categoría de edad, rama o limpiando los filtros activos."
          actionLabel="Ver todas las pruebas"
          onAction={resetFilters}
        />
      ) : (
        <div className="space-y-6">
          {filteredEvents.map((event) => (
            <section
              key={getEventKey(event)}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
            >
              {/* Encabezado del Evento */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-sky-950 px-4 py-3.5 text-white sm:px-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-lg bg-cyan-400/20 px-2.5 py-1 text-xs font-bold text-cyan-200 ring-1 ring-cyan-300/30 tabular-time">
                    #{event.eventNumber}
                  </span>
                  <h2 className="text-base font-bold tracking-tight sm:text-lg">
                    {event.title}
                  </h2>
                </div>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-sky-100">
                  {event.branch} · {event.categories.length}{' '}
                  {event.categories.length === 1 ? 'categoría' : 'categorías'}
                </span>
              </div>

              {/* Categorías dentro del evento */}
              <div className="divide-y divide-slate-200">
                {event.categories.map((category) => (
                  <div key={category.id} className="p-4 sm:p-5">
                    <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center rounded-lg bg-sky-100 px-3 py-1 text-xs font-bold text-sky-900">
                          {category.ageGroup}
                        </span>
                        <span className="text-xs text-slate-500 tabular-time">
                          {category.results.length}{' '}
                          {category.results.length === 1
                            ? 'nadador'
                            : 'nadadores'}
                        </span>
                      </div>

                      {category.record && (
                        <div className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-cyan-200 bg-cyan-50/70 px-3 py-1.5 text-xs text-cyan-950">
                          <span className="inline-flex items-center gap-1 font-bold text-cyan-800">
                            <Award className="h-3.5 w-3.5 text-cyan-600" />
                            Récord {category.record.label}:
                          </span>
                          <span className="font-extrabold text-slate-900 tabular-time">
                            {category.record.timeDisplay}
                          </span>
                          <span className="text-slate-700">
                            {category.record.holderName}
                          </span>
                          <span className="text-slate-500">
                            ({category.record.club}
                            {category.record.date
                              ? ` · ${category.record.date}`
                              : ''}
                            )
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Tabla de resultados */}
                    <div className="-mx-4 overflow-x-auto sm:mx-0 sm:rounded-xl sm:border sm:border-slate-200">
                      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                        <thead className="bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                          <tr>
                            <th className="w-16 px-3 py-2.5 text-center">
                              Puesto
                            </th>
                            <th className="px-3 py-2.5">Nadador</th>
                            <th className="hidden px-3 py-2.5 text-center sm:table-cell">
                              Edad
                            </th>
                            <th className="hidden px-3 py-2.5 md:table-cell">
                              Club / Equipo
                            </th>
                            <th className="px-3 py-2.5 text-right">Sembrado</th>
                            <th className="px-3 py-2.5 text-right">Final</th>
                            <th className="hidden px-3 py-2.5 text-right sm:table-cell">
                              Dif.
                            </th>
                            <th className="px-3 py-2.5 text-right">Pts</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {category.results.map((result) => (
                            <tr
                              key={result.id}
                              className={`transition ${getRowHighlightClass(result)}`}
                            >
                              <td className="px-3 py-2.5 text-center align-middle">
                                <PodiumBadge
                                  rank={result.rank}
                                  isTie={result.isTie}
                                  isExhibition={result.isExhibition}
                                  status={result.status}
                                />
                              </td>

                              <td className="px-3 py-2.5 align-middle">
                                <div className="flex flex-col">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {onSelectSwimmer ? (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          onSelectSwimmer(
                                            result.swimmerName,
                                            result.club
                                          )
                                        }
                                        className="text-left font-semibold text-slate-900 hover:text-sky-700 hover:underline"
                                      >
                                        {result.swimmerName}
                                      </button>
                                    ) : (
                                      <span className="font-semibold text-slate-900">
                                        {result.swimmerName}
                                      </span>
                                    )}
                                    <StatusBadge
                                      isRecordBroken={result.isRecordBroken}
                                      isExhibition={result.isExhibition}
                                      status={result.status}
                                    />
                                  </div>
                                  {/* En móvil mostramos club y edad compactos debajo del nombre */}
                                  <span className="text-xs text-slate-500 md:hidden">
                                    {result.club}
                                    {result.age !== null
                                      ? ` · ${result.age} años`
                                      : ''}
                                  </span>
                                </div>
                              </td>

                              <td className="hidden px-3 py-2.5 text-center text-slate-600 tabular-time sm:table-cell">
                                {result.age ?? '—'}
                              </td>

                              <td className="hidden px-3 py-2.5 text-slate-700 md:table-cell">
                                {result.club}
                              </td>

                              <td className="px-3 py-2.5 text-right text-xs font-medium text-slate-500 tabular-time sm:text-sm">
                                {result.seedTimeDisplay}
                              </td>

                              <td className="px-3 py-2.5 text-right align-middle">
                                <div className="flex flex-col items-end">
                                  <span
                                    className={`font-bold tabular-time ${
                                      result.isRecordBroken
                                        ? 'text-cyan-700'
                                        : result.status !== 'OK' &&
                                            !result.isExhibition
                                          ? 'text-rose-600'
                                          : 'text-slate-900'
                                    }`}
                                  >
                                    {result.isExhibition
                                      ? `x${result.finalTimeDisplay}`
                                      : result.finalTimeDisplay}
                                  </span>
                                  <div className="mt-0.5 sm:hidden">
                                    <TimeDiffBadge
                                      diffCentiseconds={
                                        result.timeDiffCentiseconds
                                      }
                                    />
                                  </div>
                                </div>
                              </td>

                              <td className="hidden px-3 py-2.5 text-right sm:table-cell">
                                <TimeDiffBadge
                                  diffCentiseconds={result.timeDiffCentiseconds}
                                />
                              </td>

                              <td className="px-3 py-2.5 text-right font-bold text-sky-900 tabular-time">
                                {result.points > 0 ? result.points : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
