'use client';

import {
  Calendar,
  Download,
  Eye,
  EyeOff,
  MapPin,
  Printer,
  Upload,
  Waves,
} from 'lucide-react';
import type { MeetData } from '@/types/meet';

interface HeaderProps {
  meet: MeetData | null;
  isPublicView: boolean;
  onTogglePublicView: () => void;
  onExportJson: () => void;
  onOpenUploader: () => void;
}

export function Header({
  meet,
  isPublicView,
  onTogglePublicView,
  onExportJson,
  onOpenUploader,
}: HeaderProps) {
  return (
    <header className="pool-hero-bg relative overflow-hidden border-b border-cyan-400/20 text-white">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-400/15 px-3 py-1 text-xs font-semibold tracking-wide text-cyan-200 ring-1 ring-cyan-300/30">
                <Waves className="h-3.5 w-3.5 text-cyan-300" />
                GRAND PRIX MASTER
              </span>
              {meet?.metadata.softwareVersion && (
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium text-sky-100">
                  {meet.metadata.softwareVersion}
                </span>
              )}
              {isPublicView && (
                <span className="rounded-full bg-emerald-400/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 ring-1 ring-emerald-300/30">
                  Vista Pública
                </span>
              )}
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {meet ? meet.metadata.name : 'Resultados de Natación'}
            </h1>

            {meet ? (
              <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-sky-100/90">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-cyan-300" />
                  {meet.metadata.date}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-cyan-300" />
                  {meet.metadata.venue}
                </span>
              </div>
            ) : (
              <p className="mt-2 max-w-2xl text-sm text-sky-100/80">
                Visualizador interactivo de tiempos, podios, puntajes por club y récords a
                partir de reportes de HY-TEK&apos;s Meet Manager 7.0.
              </p>
            )}
          </div>

          {meet && (
            <div className="no-print flex flex-wrap items-center gap-2">
              {!isPublicView && (
                <button
                  type="button"
                  onClick={onOpenUploader}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20 sm:text-sm"
                >
                  <Upload className="h-4 w-4 text-cyan-300" />
                  Cambiar archivo
                </button>
              )}

              <button
                type="button"
                onClick={onExportJson}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20 sm:text-sm"
              >
                <Download className="h-4 w-4 text-cyan-300" />
                Exportar JSON
              </button>

              {isPublicView && (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20 sm:text-sm"
                >
                  <Printer className="h-4 w-4 text-cyan-300" />
                  Imprimir
                </button>
              )}

              <button
                type="button"
                onClick={onTogglePublicView}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                  isPublicView
                    ? 'bg-white text-slate-900 hover:bg-slate-100'
                    : 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                }`}
              >
                {isPublicView ? (
                  <>
                    <EyeOff className="h-4 w-4" />
                    Salir de Vista Pública
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4" />
                    Vista Pública
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Línea decorativa estilo andarivel de pileta */}
      <div className="h-1 w-full bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500" />
    </header>
  );
}
