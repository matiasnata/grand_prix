import type { MeetData } from '@/types/meet';

const STORAGE_KEY = 'grand-prix-master:current-meet:v1';

export function saveMeetToStorage(meet: MeetData): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(meet));
  } catch {
    // Silenciar errores de cuota de almacenamiento en navegadores móviles en modo privado
  }
}

export function loadMeetFromStorage(): MeetData | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as MeetData;
    if (!parsed || !parsed.metadata || !Array.isArray(parsed.events)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearMeetFromStorage(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignorar errores de acceso a storage
  }
}
