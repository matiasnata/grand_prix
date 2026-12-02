'use client';

import { useRef, useState } from 'react';
import {
  AlertCircle,
  Database,
  FileSpreadsheet,
  FileText,
  Loader2,
  UploadCloud,
  Waves,
  X,
} from 'lucide-react';

interface FileUploadDropzoneProps {
  isLoading: boolean;
  errorMessage: string | null;
  onFileSelected: (file: File) => void;
  onLoadSample: () => void;
  onDismissError: () => void;
  onCancel?: () => void;
  compact?: boolean;
}

export function FileUploadDropzone({
  isLoading,
  errorMessage,
  onFileSelected,
  onLoadSample,
  onDismissError,
  onCancel,
  compact = false,
}: FileUploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) {
      return;
    }
    onFileSelected(files[0]);
  };

  return (
    <section className="mx-auto w-full max-w-3xl">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-800 ring-1 ring-cyan-200">
              <Waves className="h-3.5 w-3.5 text-cyan-600" />
              HY-TEK Meet Manager 7.0
            </div>
            <h2 className="mt-3 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {compact
                ? 'Cargar otro reporte de resultados'
                : 'Subí el reporte de resultados del Grand Prix Master'}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Procesamiento 100% local en tu navegador. Soportamos PDF exportado por Meet
              Manager 7.0, TXT, CSV o un archivo JSON ya procesado.
            </p>
          </div>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              aria-label="Cerrar carga de archivo"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {errorMessage && (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div className="flex-1">{errorMessage}</div>
            <button
              type="button"
              onClick={onDismissError}
              className="text-rose-500 hover:text-rose-700"
              aria-label="Cerrar error"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            handleFiles(event.dataTransfer.files);
          }}
          className={`mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${
            isDragging
              ? 'border-cyan-500 bg-cyan-50/70'
              : 'border-slate-300 bg-slate-50/70 hover:border-sky-400 hover:bg-sky-50/40'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.txt,.csv,.json,application/pdf,text/plain,text/csv,application/json"
            className="hidden"
            onChange={(event) => {
              handleFiles(event.target.files);
              event.target.value = '';
            }}
          />

          {isLoading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="h-10 w-10 animate-spin text-sky-600" />
              <p className="text-sm font-semibold text-slate-800">
                Analizando reporte de Meet Manager...
              </p>
              <p className="text-xs text-slate-500">
                Extrayendo eventos, categorías, tiempos, récords y puntajes
              </p>
            </div>
          ) : (
            <>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-950 text-cyan-300 shadow-md">
                <UploadCloud className="h-7 w-7" />
              </div>
              <p className="mt-4 text-base font-semibold text-slate-900">
                Arrastrá tu archivo aquí o hacé clic para elegirlo
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Formatos admitidos: PDF (Meet Manager 7.0), TXT, CSV y JSON
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 ring-1 ring-slate-200">
                  <FileText className="h-3.5 w-3.5 text-rose-500" />
                  .PDF
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 ring-1 ring-slate-200">
                  <FileText className="h-3.5 w-3.5 text-sky-600" />
                  .TXT
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 ring-1 ring-slate-200">
                  <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
                  .CSV
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 ring-1 ring-slate-200">
                  <Database className="h-3.5 w-3.5 text-amber-600" />
                  .JSON
                </span>
              </div>
            </>
          )}
        </div>

        <div className="mt-5 flex flex-col items-center justify-between gap-3 rounded-xl bg-slate-900 px-4 py-3.5 text-white sm:flex-row">
          <div className="text-center sm:text-left">
            <p className="text-sm font-semibold">¿Querés probar la interfaz al instante?</p>
            <p className="text-xs text-slate-300">
              Cargá una fecha de ejemplo del Grand Prix Master con clubes reales de Zona Sur.
            </p>
          </div>
          <button
            type="button"
            disabled={isLoading}
            onClick={onLoadSample}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-50"
          >
            <Waves className="h-4 w-4" />
            Cargar datos de ejemplo
          </button>
        </div>
      </div>
    </section>
  );
}
