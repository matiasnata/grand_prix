import {
  CATEGORY_SUBHEADER_REGEX,
  COLUMN_HEADER_REGEX,
  DATE_IN_LINE_REGEX,
  EVENT_HEADER_REGEX,
  normalizeAgeRange,
  normalizeBranch,
  PAGE_BOILERPLATE_REGEX,
  RECORD_LINE_REGEX,
  RESULT_ROW_FINAL_ONLY_REGEX,
  RESULT_ROW_WITH_SEED_REGEX,
  SEPARATOR_LINE_REGEX,
  SOFTWARE_HEADER_REGEX,
  SPLIT_LINE_REGEX,
} from '@/lib/parser/patterns';
import {
  calculateTimeDiffCentiseconds,
  normalizeTimeDisplay,
  parseSwimTimeToCentiseconds,
} from '@/lib/parser/timeUtils';
import type {
  CategoryGroup,
  CategoryRecord,
  GenderBranch,
  MeetData,
  MeetMetadata,
  ResultStatus,
  SourceFormat,
  SwimEvent,
  SwimmerResult,
} from '@/types/meet';

interface ParsedEventLine {
  eventNumber: number;
  branch: GenderBranch;
  ageRange: string | null;
  distance: string;
  stroke: string;
  eventName: string;
}

function parseEventHeaderLine(eventNumber: number, remainder: string): ParsedEventLine {
  let working = remainder.trim();
  let branch: GenderBranch = 'Mixto';
  let ageRange: string | null = null;

  const branchMatch = working.match(
    /^(Hombres|Mujeres|Varones|Damas|Mixto|Men|Women|Mixed)\b\s*/i
  );
  if (branchMatch) {
    branch = normalizeBranch(branchMatch[1]);
    working = working.slice(branchMatch[0].length).trim();
  }

  const ageMatch = working.match(
    /^(Pre-?Master|\d{2}\s*-\s*\d{2}|\d{2}\s*\+|\d{2}\s*(?:&|y)\s*(?:Mayores|Over|Más))\b\s*/i
  );
  if (ageMatch) {
    ageRange = normalizeAgeRange(ageMatch[1]);
    working = working.slice(ageMatch[0].length).trim();
  }

  // Extraer distancia + unidad (ej. "50 CC Metro", "100 SC Meter", "200m") y estilo
  const distanceStrokeMatch = working.match(
    /^(\d{2,4}\s*(?:CC\s*Metro|CL\s*Metro|SC\s*Meter|LC\s*Meter|Metros?|m)?)\s+(.+)$/i
  );

  const distance = distanceStrokeMatch ? distanceStrokeMatch[1].trim() : '';
  const stroke = distanceStrokeMatch ? distanceStrokeMatch[2].trim() : working;
  const eventName = working || `Prueba ${eventNumber}`;

  return {
    eventNumber,
    branch,
    ageRange,
    distance,
    stroke,
    eventName,
  };
}

function parseRecordHolderAndClub(rawRest: string): {
  holderName: string;
  club: string;
} {
  const trimmed = rawRest.trim();

  // Formato "Apellido, Nombre - Club"
  const dashSplit = trimmed.split(/\s+[-–]\s+/);
  if (dashSplit.length >= 2) {
    return {
      holderName: dashSplit[0].trim(),
      club: dashSplit.slice(1).join(' - ').trim(),
    };
  }

  // Formato "Apellido, Nombre (Club)"
  const parenMatch = trimmed.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
  if (parenMatch) {
    return {
      holderName: parenMatch[1].trim(),
      club: parenMatch[2].trim(),
    };
  }

  // Formato separado por dos o más espacios "Apellido, Nombre    Club"
  const multiSpaceSplit = trimmed.split(/\s{2,}/);
  if (multiSpaceSplit.length >= 2) {
    return {
      holderName: multiSpaceSplit[0].trim(),
      club: multiSpaceSplit.slice(1).join(' ').trim(),
    };
  }

  return {
    holderName: trimmed,
    club: 'Sin club',
  };
}

function parseSwimmerIdentity(middleSection: string): {
  swimmerName: string;
  age: number | null;
  club: string;
} {
  const trimmed = middleSection.trim();

  // Caso principal: Nombre + Edad (2 dígitos razonables) + Club
  const ageSplitMatch = trimmed.match(/^(.+?)\s+(\d{1,2})\s+(.+)$/);
  if (ageSplitMatch) {
    const parsedAge = Number.parseInt(ageSplitMatch[2], 10);
    if (parsedAge >= 14 && parsedAge <= 99) {
      return {
        swimmerName: ageSplitMatch[1].trim(),
        age: parsedAge,
        club: ageSplitMatch[3].trim(),
      };
    }
  }

  // Fallback por columnas con 2+ espacios (ej. cuando no figura la edad)
  const columns = trimmed.split(/\s{2,}/).map((col) => col.trim()).filter(Boolean);
  if (columns.length >= 3 && /^\d{1,2}$/.test(columns[1])) {
    return {
      swimmerName: columns[0],
      age: Number.parseInt(columns[1], 10),
      club: columns.slice(2).join(' '),
    };
  }
  if (columns.length >= 2) {
    return {
      swimmerName: columns[0],
      age: null,
      club: columns.slice(1).join(' '),
    };
  }

  return {
    swimmerName: trimmed,
    age: null,
    club: 'Sin club',
  };
}

function extractFinalTokenDetails(rawFinalToken: string): {
  finalTimeDisplay: string;
  finalTimeCentiseconds: number | null;
  isRecordBroken: boolean;
  isExhibition: boolean;
  status: ResultStatus;
} {
  const trimmed = rawFinalToken.trim();
  const upper = trimmed.toUpperCase();

  if (upper === 'DQ' || upper === 'NS' || upper === 'DNF' || upper === 'SCR') {
    return {
      finalTimeDisplay: upper,
      finalTimeCentiseconds: null,
      isRecordBroken: false,
      isExhibition: false,
      status: upper as ResultStatus,
    };
  }

  const isExhibition = /^[xX]/.test(trimmed);
  const isRecordBroken = /[R*]$/i.test(trimmed);

  const cleanedTime = trimmed
    .replace(/^[xXJ]/, '')
    .replace(/\s*[R*]$/i, '')
    .trim();

  const normalizedDisplay = normalizeTimeDisplay(cleanedTime);
  const finalTimeCentiseconds = parseSwimTimeToCentiseconds(normalizedDisplay);

  return {
    finalTimeDisplay: normalizedDisplay,
    finalTimeCentiseconds,
    isRecordBroken,
    isExhibition,
    status: isExhibition ? 'EXHIBITION' : 'OK',
  };
}

function parsePoints(rawPoints?: string): number {
  if (!rawPoints) {
    return 0;
  }
  const normalized = rawPoints.trim().replace(',', '.');
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

function parseRank(rawRank: string): {
  rank: number | null;
  isTie: boolean;
  statusFromRank?: ResultStatus;
} {
  const trimmed = rawRank.trim().toUpperCase();
  if (trimmed === 'DQ' || trimmed === 'NS' || trimmed === 'DNF' || trimmed === 'SCR') {
    return { rank: null, isTie: false, statusFromRank: trimmed as ResultStatus };
  }
  if (/^-{2,3}$/.test(trimmed)) {
    return { rank: null, isTie: false };
  }
  const isTie = trimmed.startsWith('*');
  const numeric = Number.parseInt(trimmed.replace('*', ''), 10);
  return {
    rank: Number.isFinite(numeric) ? numeric : null,
    isTie,
  };
}

/**
 * Parsea un reporte de texto de HY-TEK Meet Manager 7.0 (proveniente de PDF o TXT)
 * en un objeto estructurado MeetData.
 */
export function parseMeetManagerReport(
  rawText: string,
  options?: { sourceFileName?: string; format?: SourceFormat }
): MeetData {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n');

  const metadata: MeetMetadata = {
    name: 'Torneo Grand Prix Master',
    date: 'Fecha no especificada',
    venue: 'Sede no especificada',
    sourceFileName: options?.sourceFileName,
  };

  const eventsByKey = new Map<string, SwimEvent>();
  const orderedEvents: SwimEvent[] = [];
  const headerCandidates: string[] = [];
  const unparsedLines: string[] = [];

  let currentEvent: SwimEvent | null = null;
  let currentCategory: CategoryGroup | null = null;
  let parsedResultsCount = 0;
  let hasSeenFirstEvent = false;

  const ensureEvent = (parsed: ParsedEventLine): SwimEvent => {
    const key = `${parsed.eventNumber}-${parsed.branch}`;
    const existing = eventsByKey.get(key);
    if (existing) {
      return existing;
    }

    const title = `Evento ${parsed.eventNumber} - ${parsed.eventName}`;
    const created: SwimEvent = {
      eventNumber: parsed.eventNumber,
      title,
      distance: parsed.distance,
      stroke: parsed.stroke,
      branch: parsed.branch,
      categories: [],
    };
    eventsByKey.set(key, created);
    orderedEvents.push(created);
    return created;
  };

  const ensureCategory = (
    event: SwimEvent,
    branch: GenderBranch,
    ageRange: string
  ): CategoryGroup => {
    const existing = event.categories.find(
      (cat) => cat.branch === branch && cat.ageRange === ageRange
    );
    if (existing) {
      return existing;
    }

    const created: CategoryGroup = {
      id: `cat-${event.eventNumber}-${branch.toLowerCase()}-${ageRange}`,
      branch,
      ageGroup: `${branch} ${ageRange}`,
      ageRange,
      record: null,
      results: [],
    };
    event.categories.push(created);
    return created;
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      continue;
    }

    // 1. Encabezado de software HY-TEK (repetido en cada página)
    const softwareMatch = trimmed.match(SOFTWARE_HEADER_REGEX);
    if (softwareMatch) {
      if (!metadata.softwareVersion) {
        metadata.softwareVersion = `HY-TEK's MEET MANAGER ${softwareMatch[1]}`;
      }
      if (metadata.date === 'Fecha no especificada') {
        const dateMatch = trimmed.match(DATE_IN_LINE_REGEX);
        if (dateMatch) {
          metadata.date = dateMatch[1];
        }
      }
      continue;
    }

    // 2. Separadores, encabezados de columna, paginación y parciales (splits)
    if (
      SEPARATOR_LINE_REGEX.test(trimmed) ||
      COLUMN_HEADER_REGEX.test(trimmed) ||
      PAGE_BOILERPLATE_REGEX.test(trimmed)
    ) {
      continue;
    }

    if (hasSeenFirstEvent && SPLIT_LINE_REGEX.test(trimmed)) {
      continue;
    }

    // 3. Encabezado de Evento
    const eventMatch = trimmed.match(EVENT_HEADER_REGEX);
    if (eventMatch) {
      hasSeenFirstEvent = true;
      const eventNumber = Number.parseInt(eventMatch[1], 10);
      const parsedEvent = parseEventHeaderLine(eventNumber, eventMatch[2]);
      currentEvent = ensureEvent(parsedEvent);

      if (parsedEvent.ageRange) {
        currentCategory = ensureCategory(
          currentEvent,
          parsedEvent.branch,
          parsedEvent.ageRange
        );
      } else {
        currentCategory = null;
      }
      continue;
    }

    // 4. Antes del primer evento, recolectamos metadata del torneo
    if (!hasSeenFirstEvent) {
      headerCandidates.push(trimmed);
      continue;
    }

    // 5. Subencabezado de Categoría (ej. "Hombres 25-29", "Categoría: Mujeres 30-34")
    const categoryMatch = trimmed.match(CATEGORY_SUBHEADER_REGEX);
    if (categoryMatch && currentEvent) {
      const branch = normalizeBranch(categoryMatch[1]);
      const ageRange = normalizeAgeRange(categoryMatch[2]);
      currentCategory = ensureCategory(currentEvent, branch, ageRange);
      continue;
    }

    // 6. Línea de Récord de categoría
    const recordMatch = trimmed.match(RECORD_LINE_REGEX);
    if (recordMatch && currentEvent) {
      if (!currentCategory) {
        currentCategory = ensureCategory(currentEvent, currentEvent.branch, 'General');
      }
      const label = recordMatch[1].trim();
      const timeDisplay = normalizeTimeDisplay(recordMatch[2]);
      const date = recordMatch[3]?.trim();
      const { holderName, club } = parseRecordHolderAndClub(recordMatch[4]);
      const record: CategoryRecord = {
        label,
        timeDisplay,
        timeCentiseconds: parseSwimTimeToCentiseconds(timeDisplay),
        holderName,
        club,
        date,
      };
      currentCategory.record = record;
      continue;
    }

    // 7. Fila de resultado de nadador
    const rowWithSeed = rawLine.match(RESULT_ROW_WITH_SEED_REGEX);
    const rowFinalOnly = !rowWithSeed
      ? rawLine.match(RESULT_ROW_FINAL_ONLY_REGEX)
      : null;

    if ((rowWithSeed || rowFinalOnly) && currentEvent) {
      if (!currentCategory) {
        currentCategory = ensureCategory(currentEvent, currentEvent.branch, 'General');
      }

      const rawRank = rowWithSeed ? rowWithSeed[1] : rowFinalOnly![1];
      const middle = rowWithSeed ? rowWithSeed[2] : rowFinalOnly![2];
      const rawSeed = rowWithSeed ? rowWithSeed[3] : 'NT';
      const rawFinal = rowWithSeed ? rowWithSeed[4] : rowFinalOnly![3];
      const rawPoints = rowWithSeed ? rowWithSeed[5] : rowFinalOnly![4];

      const { rank, isTie, statusFromRank } = parseRank(rawRank);
      const { swimmerName, age, club } = parseSwimmerIdentity(middle);
      const seedDisplay = normalizeTimeDisplay(rawSeed);
      const seedCs = parseSwimTimeToCentiseconds(seedDisplay);
      const finalDetails = extractFinalTokenDetails(rawFinal);
      const finalStatus = statusFromRank ?? finalDetails.status;
      const points = finalDetails.isExhibition || finalStatus !== 'OK' ? 0 : parsePoints(rawPoints);

      const eventCleanName = currentEvent.title.replace(/^Evento\s+\d+\s*-\s*/i, '');

      const result: SwimmerResult = {
        id: `res-${currentEvent.eventNumber}-${currentCategory.ageRange}-${parsedResultsCount + 1}`,
        eventNumber: currentEvent.eventNumber,
        eventName: eventCleanName,
        branch: currentCategory.branch,
        category: currentCategory.ageRange,
        rank: finalDetails.isExhibition || finalStatus !== 'OK' ? null : rank,
        isTie: isTie || undefined,
        swimmerName,
        age,
        club,
        seedTimeDisplay: seedDisplay,
        seedTimeCentiseconds: seedCs,
        finalTimeDisplay: finalDetails.finalTimeDisplay,
        finalTimeCentiseconds: finalDetails.finalTimeCentiseconds,
        timeDiffCentiseconds: calculateTimeDiffCentiseconds(
          seedCs,
          finalDetails.finalTimeCentiseconds
        ),
        points,
        isRecordBroken: finalDetails.isRecordBroken,
        isExhibition: finalDetails.isExhibition,
        status: finalStatus,
      };

      currentCategory.results.push(result);
      parsedResultsCount += 1;
      continue;
    }

    // Si la línea parece contener datos relevantes pero no coincidió con ningún patrón
    if (trimmed.length > 4) {
      unparsedLines.push(trimmed);
    }
  }

  // Completar metadata desde las líneas de cabecera previas al Evento 1
  if (headerCandidates.length > 0) {
    metadata.name = headerCandidates[0];
  }
  if (headerCandidates.length > 1) {
    const secondLine = headerCandidates[1];
    const dateInSecond = secondLine.match(DATE_IN_LINE_REGEX);
    if (dateInSecond) {
      metadata.date = dateInSecond[1];
      const venueCandidate = secondLine
        .replace(dateInSecond[0], '')
        .replace(/^[-–,\s]+|[-–,\s]+$/g, '')
        .trim();
      if (venueCandidate) {
        metadata.venue = venueCandidate;
      }
    } else {
      metadata.venue = secondLine;
    }
  }
  if (headerCandidates.length > 2 && metadata.date === 'Fecha no especificada') {
    const dateMatch = headerCandidates[2].match(DATE_IN_LINE_REGEX);
    if (dateMatch) {
      metadata.date = dateMatch[1];
    }
  }

  // Detectar empates implícitos (mismo rank numérico en la misma categoría)
  for (const event of orderedEvents) {
    for (const category of event.categories) {
      const rankCounts = new Map<number, number>();
      for (const result of category.results) {
        if (result.rank !== null) {
          rankCounts.set(result.rank, (rankCounts.get(result.rank) ?? 0) + 1);
        }
      }
      for (const result of category.results) {
        if (result.rank !== null && (rankCounts.get(result.rank) ?? 0) > 1) {
          result.isTie = true;
        }
      }
    }
  }

  return {
    metadata,
    events: orderedEvents,
    diagnostics: {
      totalLines: lines.length,
      parsedResults: parsedResultsCount,
      unparsedLines,
      format: options?.format ?? 'txt',
    },
  };
}

/**
 * Parsea una exportación CSV simple de resultados del torneo.
 */
export function parseCsvMeetReport(
  rawCsv: string,
  sourceFileName?: string
): MeetData {
  const lines = rawCsv
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((line) => line.trim().length > 0);

  if (lines.length < 2) {
    return {
      metadata: {
        name: sourceFileName?.replace(/\.csv$/i, '') ?? 'Torneo CSV',
        date: 'Fecha no especificada',
        venue: 'Importado desde CSV',
        sourceFileName,
      },
      events: [],
      diagnostics: {
        totalLines: lines.length,
        parsedResults: 0,
        unparsedLines: lines,
        format: 'csv',
      },
    };
  }

  const delimiter = lines[0].includes(';') ? ';' : ',';
  const splitCsvLine = (line: string): string[] => {
    const values: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i += 1) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === delimiter && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    values.push(current.trim());
    return values;
  };

  const headers = splitCsvLine(lines[0]).map((h) =>
    h
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
  );

  const findColumnIndex = (...candidates: string[]): number =>
    headers.findIndex((header) =>
      candidates.some((candidate) => header.includes(candidate))
    );

  const idxEventNum = findColumnIndex('numero', 'nro', 'event_num', 'evento_num');
  const idxEventName = findColumnIndex('evento', 'prueba', 'event');
  const idxBranch = findColumnIndex('rama', 'sexo', 'genero', 'branch', 'gender');
  const idxCategory = findColumnIndex('categoria', 'category', 'grupo');
  const idxRank = findColumnIndex('puesto', 'pos', 'rank', 'place');
  const idxName = findColumnIndex('nombre', 'nadador', 'name', 'swimmer');
  const idxAge = findColumnIndex('edad', 'age');
  const idxClub = findColumnIndex('club', 'equipo', 'team');
  const idxSeed = findColumnIndex('sembrado', 'seed');
  const idxFinal = findColumnIndex('final', 'tiempo', 'time');
  const idxPoints = findColumnIndex('punto', 'point');

  const eventsMap = new Map<string, SwimEvent>();
  const orderedEvents: SwimEvent[] = [];
  const unparsedLines: string[] = [];
  let parsedResults = 0;

  for (let i = 1; i < lines.length; i += 1) {
    const cols = splitCsvLine(lines[i]);
    const swimmerName = idxName >= 0 ? cols[idxName] : '';
    const rawFinal = idxFinal >= 0 ? cols[idxFinal] : '';

    if (!swimmerName || !rawFinal) {
      unparsedLines.push(lines[i]);
      continue;
    }

    const rawEventName = idxEventName >= 0 ? cols[idxEventName] : 'Prueba 1';
    const inferredEventNumber =
      idxEventNum >= 0 && cols[idxEventNum]
        ? Number.parseInt(cols[idxEventNum], 10)
        : Number.parseInt(rawEventName.match(/\d+/)?.[0] ?? '1', 10);
    const eventNumber = Number.isFinite(inferredEventNumber) ? inferredEventNumber : 1;
    const branch = normalizeBranch(idxBranch >= 0 ? cols[idxBranch] || 'Mixto' : 'Mixto');
    const ageRange = normalizeAgeRange(
      idxCategory >= 0 && cols[idxCategory] ? cols[idxCategory] : 'General'
    );

    const eventKey = `${eventNumber}-${branch}`;
    let event = eventsMap.get(eventKey);
    if (!event) {
      const cleanName = rawEventName.replace(/^Evento\s+\d+\s*[-:]?\s*/i, '').trim() || rawEventName;
      event = {
        eventNumber,
        title: `Evento ${eventNumber} - ${cleanName}`,
        distance: '',
        stroke: cleanName,
        branch,
        categories: [],
      };
      eventsMap.set(eventKey, event);
      orderedEvents.push(event);
    }

    let category = event.categories.find(
      (cat) => cat.branch === branch && cat.ageRange === ageRange
    );
    if (!category) {
      category = {
        id: `cat-${eventNumber}-${branch.toLowerCase()}-${ageRange}`,
        branch,
        ageGroup: `${branch} ${ageRange}`,
        ageRange,
        record: null,
        results: [],
      };
      event.categories.push(category);
    }

    const rankInfo = parseRank(idxRank >= 0 ? cols[idxRank] || '---' : '---');
    const seedDisplay = normalizeTimeDisplay(idxSeed >= 0 ? cols[idxSeed] || 'NT' : 'NT');
    const seedCs = parseSwimTimeToCentiseconds(seedDisplay);
    const finalDetails = extractFinalTokenDetails(rawFinal);
    const finalStatus = rankInfo.statusFromRank ?? finalDetails.status;
    const ageVal = idxAge >= 0 ? Number.parseInt(cols[idxAge] || '', 10) : Number.NaN;

    category.results.push({
      id: `csv-${eventNumber}-${ageRange}-${i}`,
      eventNumber,
      eventName: event.stroke,
      branch,
      category: ageRange,
      rank: finalDetails.isExhibition || finalStatus !== 'OK' ? null : rankInfo.rank,
      isTie: rankInfo.isTie || undefined,
      swimmerName,
      age: Number.isFinite(ageVal) ? ageVal : null,
      club: idxClub >= 0 && cols[idxClub] ? cols[idxClub] : 'Sin club',
      seedTimeDisplay: seedDisplay,
      seedTimeCentiseconds: seedCs,
      finalTimeDisplay: finalDetails.finalTimeDisplay,
      finalTimeCentiseconds: finalDetails.finalTimeCentiseconds,
      timeDiffCentiseconds: calculateTimeDiffCentiseconds(
        seedCs,
        finalDetails.finalTimeCentiseconds
      ),
      points:
        finalDetails.isExhibition || finalStatus !== 'OK'
          ? 0
          : parsePoints(idxPoints >= 0 ? cols[idxPoints] : '0'),
      isRecordBroken: finalDetails.isRecordBroken,
      isExhibition: finalDetails.isExhibition,
      status: finalStatus,
    });
    parsedResults += 1;
  }

  return {
    metadata: {
      name: sourceFileName?.replace(/\.csv$/i, '') ?? 'Resultados CSV',
      date: 'Fecha no especificada',
      venue: 'Importado desde CSV',
      sourceFileName,
    },
    events: orderedEvents,
    diagnostics: {
      totalLines: lines.length,
      parsedResults,
      unparsedLines,
      format: 'csv',
    },
  };
}
