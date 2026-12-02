/**
 * Utilidades para convertir, formatear y comparar tiempos de natación (mm:ss.cc / ss.cc).
 */

const TIME_PATTERN = /^(?:(\d{1,2}):)?(\d{1,2})[.,](\d{2})$/;

/**
 * Convierte un tiempo de natación (ej. "27.45", "27,45", "1:04.22") a centésimas de segundo.
 * Devuelve null si es "NT", "DQ", "NS" o no representa un tiempo válido.
 */
export function parseSwimTimeToCentiseconds(rawTime: string | null | undefined): number | null {
  if (!rawTime) {
    return null;
  }

  const cleaned = rawTime
    .trim()
    .replace(/^[xXJ]/, '')
    .replace(/[R*]+$/i, '')
    .trim();

  const match = cleaned.match(TIME_PATTERN);
  if (!match) {
    return null;
  }

  const minutes = match[1] ? Number.parseInt(match[1], 10) : 0;
  const seconds = Number.parseInt(match[2], 10);
  const centiseconds = Number.parseInt(match[3], 10);

  if (seconds >= 60) {
    return null;
  }

  return minutes * 6000 + seconds * 100 + centiseconds;
}

/**
 * Formatea centésimas de segundo al formato estándar de natación (ss.cc o m:ss.cc).
 */
export function formatCentisecondsToTime(totalCentiseconds: number): string {
  const absolute = Math.abs(Math.round(totalCentiseconds));
  const minutes = Math.floor(absolute / 6000);
  const remaining = absolute % 6000;
  const seconds = Math.floor(remaining / 100);
  const centiseconds = remaining % 100;

  const csText = String(centiseconds).padStart(2, '0');
  if (minutes > 0) {
    return `${minutes}:${String(seconds).padStart(2, '0')}.${csText}`;
  }
  return `${seconds}.${csText}`;
}

/**
 * Calcula la diferencia en centésimas entre tiempo final y sembrado.
 * Valor negativo = el nadador mejoró su marca.
 * Valor positivo = el nadador empeoró su marca.
 */
export function calculateTimeDiffCentiseconds(
  seedCentiseconds: number | null,
  finalCentiseconds: number | null
): number | null {
  if (seedCentiseconds === null || finalCentiseconds === null) {
    return null;
  }
  return finalCentiseconds - seedCentiseconds;
}

/**
 * Formatea una diferencia de tiempo en centésimas con signo (ej. "-0.84s", "+1.12s", "0.00s").
 */
export function formatTimeDiff(diffCentiseconds: number | null): string | null {
  if (diffCentiseconds === null) {
    return null;
  }

  if (diffCentiseconds === 0) {
    return '0.00s';
  }

  const sign = diffCentiseconds < 0 ? '-' : '+';
  return `${sign}${formatCentisecondsToTime(diffCentiseconds)}s`;
}

/**
 * Normaliza un tiempo de visualización para usar punto decimal consistente (ej. "27,45" -> "27.45").
 */
export function normalizeTimeDisplay(rawTime: string): string {
  const trimmed = rawTime.trim();
  const upper = trimmed.toUpperCase();
  if (['NT', 'DQ', 'NS', 'DNF', 'SCR', '---', '--'].includes(upper)) {
    return upper === '--' ? '---' : upper;
  }
  return trimmed.replace(',', '.');
}
