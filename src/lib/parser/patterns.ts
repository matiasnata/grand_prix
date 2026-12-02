import type { GenderBranch } from '@/types/meet';

/**
 * Patrones y utilidades de reconocimiento para reportes de HY-TEK's Meet Manager 7.0
 * (en español e inglés).
 */

export const SOFTWARE_HEADER_REGEX =
  /HY-TEK'?s?\s+MEET\s+MANAGER\s+([\d.]+)/i;

export const DATE_IN_LINE_REGEX =
  /\b(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})\b/;

export const SEPARATOR_LINE_REGEX = /^[-=_*•\s]{3,}$/;

export const COLUMN_HEADER_REGEX =
  /^(?:(?:Puesto|Pos\.?|Pl\.?)\s+)?(?:Nombre|Name)\s+(?:Edad|Age)\s+(?:Equipo|Club|Team)/i;

export const PAGE_BOILERPLATE_REGEX =
  /^(?:Resultados|Results|Página\s+\d+|Page\s+\d+|Fin\s+de\s+Resultados)$/i;

/**
 * Líneas de parciales (splits) que aparecen debajo de pruebas de 100m+, ej.:
 * "29.45   1:01.94 (32.49)" o "r:+0.74  29.45"
 */
export const SPLIT_LINE_REGEX =
  /^(?:r:[+-]?\d[.,]\d{2}\s+)?(?:(?:\d{1,2}:)?\d{1,2}[.,]\d{2}(?:\s*\((?:\d{1,2}:)?\d{1,2}[.,]\d{2}\))?\s*)+$/i;

/**
 * Encabezado de evento:
 * Ej. "Evento 1  Hombres 18-24 50 CC Metro Estilo Libre"
 * Ej. "Evento 1 - 50 CC Metro Estilo Libre"
 * Ej. "Event 2  Women 25-29 100 SC Meter IM"
 */
export const EVENT_HEADER_REGEX =
  /^(?:Evento|Event)\s+(\d+)\s*[-–:]?\s*(.+)$/i;

/**
 * Encabezado independiente de categoría:
 * Ej. "Hombres 25-29", "Mujeres 18-24", "Categoría: Hombres 30-34",
 * "Hombres 50+", "Hombres 18 & Over", "Hombres Pre-Master"
 */
export const CATEGORY_SUBHEADER_REGEX =
  /^(?:(?:Categor[ií]a|Category)\s*:\s*)?(Hombres|Mujeres|Varones|Damas|Mixto|Men|Women|Mixed)\s+((?:Pre-?Master|\d{2}\s*-\s*\d{2}|\d{2}\s*\+|\d{2}\s*(?:&|y)\s*(?:Mayores|Over|Más)))(?:\s+.*)?$/i;

/**
 * Línea de récord de categoría:
 * Ej. "GPM: 24.85  R  12/05/2023  Martínez, Lucas - Juventud de Bernal"
 * Ej. "Récord Torneo: 1:04.10 * 14/09/2024 Vega, Hernán (Argentinos de Quilmes)"
 */
export const RECORD_LINE_REGEX =
  /^([A-Za-zÁÉÍÓÚÑáéíóúñ0-9 ._-]{1,28}):\s*((?:\d{1,2}:)?\d{1,2}[.,]\d{2})(?:\s+[R*#])?(?:\s+(\d{1,2}[/-]\d{1,2}[/-]\d{2,4}))?\s+(.+)$/i;

/**
 * Fila de resultado completa (con sembrado y final, puntos opcionales).
 * Soporta puestos numéricos, empates (*2), exhibición (--- / x26.88),
 * récords (24.18 R / 24.18R / 24.18*), DQ, NS, DNF, SCR.
 */
export const RESULT_ROW_WITH_SEED_REGEX =
  /^\s*(\*?\d{1,3}|-{2,3}|DQ|NS|DNF|SCR)\s+(.+?)\s+(NT|(?:\d{1,2}:)?\d{1,2}[.,]\d{2})\s+((?:[xXJ]?(?:\d{1,2}:)?\d{1,2}[.,]\d{2}(?:\s*[R*])?)|DQ|NS|DNF|SCR)(?:\s+(\d{1,3}(?:[.,]\d{1,2})?))?\s*$/i;

/**
 * Fila alternativa cuando el reporte no incluye columna de tiempo de sembrado.
 */
export const RESULT_ROW_FINAL_ONLY_REGEX =
  /^\s*(\*?\d{1,3}|-{2,3})\s+(.+?)\s+((?:[xXJ]?(?:\d{1,2}:)?\d{1,2}[.,]\d{2}(?:\s*[R*])?)|DQ|NS|DNF|SCR)(?:\s+(\d{1,3}(?:[.,]\d{1,2})?))?\s*$/i;

export function normalizeBranch(raw: string): GenderBranch {
  const lower = raw.trim().toLowerCase();
  if (lower.startsWith('h') || lower.startsWith('v') || lower === 'men') {
    return 'Hombres';
  }
  if (lower.startsWith('m') && !lower.startsWith('mix')) {
    return 'Mujeres';
  }
  if (lower.startsWith('d') || lower === 'women') {
    return 'Mujeres';
  }
  return 'Mixto';
}

export function normalizeAgeRange(raw: string): string {
  return raw
    .trim()
    .replace(/\s*-\s*/g, '-')
    .replace(/\s*\+/, '+')
    .replace(/^pre-?master$/i, 'Pre-Master');
}
