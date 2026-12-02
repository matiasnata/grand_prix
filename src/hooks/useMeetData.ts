'use client';

import { useCallback, useEffect, useState } from 'react';
import { SAMPLE_MEET_DATA } from '@/data/sampleMeet';
import { extractMeetFromFile } from '@/lib/extractors';
import { downloadMeetAsJson } from '@/lib/storage/exportJson';
import {
  clearMeetFromStorage,
  loadMeetFromStorage,
  saveMeetToStorage,
} from '@/lib/storage/localStorage';
import type { MeetData } from '@/types/meet';

export function useMeetData() {
  const [meetData, setMeetData] = useState<MeetData | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPublicView, setIsPublicView] = useState(false);

  useEffect(() => {
    const stored = loadMeetFromStorage();
    if (stored) {
      setMeetData(stored);
    }

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('vista') === 'publica') {
        setIsPublicView(true);
        if (!stored) {
          setMeetData(SAMPLE_MEET_DATA);
        }
      }
    }

    setIsHydrated(true);
  }, []);

  const updatePublicView = useCallback((nextValue: boolean) => {
    setIsPublicView(nextValue);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (nextValue) {
        url.searchParams.set('vista', 'publica');
      } else {
        url.searchParams.delete('vista');
      }
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  const loadFile = useCallback(async (file: File) => {
    setIsLoadingFile(true);
    setErrorMessage(null);
    try {
      const parsed = await extractMeetFromFile(file);
      if (parsed.events.length === 0) {
        setErrorMessage(
          'No se detectaron eventos ni resultados de HY-TEK Meet Manager en este archivo. Verificá que sea un reporte de resultados (PDF, TXT o CSV).'
        );
        return;
      }
      setMeetData(parsed);
      saveMeetToStorage(parsed);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Ocurrió un error al procesar el archivo.';
      setErrorMessage(message);
    } finally {
      setIsLoadingFile(false);
    }
  }, []);

  const loadSampleData = useCallback(() => {
    setErrorMessage(null);
    setMeetData(SAMPLE_MEET_DATA);
    saveMeetToStorage(SAMPLE_MEET_DATA);
  }, []);

  const clearMeet = useCallback(() => {
    setErrorMessage(null);
    setMeetData(null);
    clearMeetFromStorage();
  }, []);

  const exportJson = useCallback(() => {
    if (meetData) {
      downloadMeetAsJson(meetData);
    }
  }, [meetData]);

  return {
    meetData,
    isHydrated,
    isLoadingFile,
    errorMessage,
    isPublicView,
    loadFile,
    loadSampleData,
    clearMeet,
    exportJson,
    togglePublicView: () => updatePublicView(!isPublicView),
    setPublicView: updatePublicView,
    dismissError: () => setErrorMessage(null),
  };
}
