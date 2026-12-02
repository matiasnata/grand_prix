import { extractTextFromPdfFile } from '@/lib/extractors/pdfExtractor';
import {
  parseExportedMeetJson,
  readTextFileWithEncodingFallback,
} from '@/lib/extractors/textExtractor';
import {
  parseCsvMeetReport,
  parseMeetManagerReport,
} from '@/lib/parser/meetManagerParser';
import type { MeetData } from '@/types/meet';

export async function extractMeetFromFile(file: File): Promise<MeetData> {
  const lowerName = file.name.toLowerCase();

  if (lowerName.endsWith('.json')) {
    const rawJson = await readTextFileWithEncodingFallback(file);
    return parseExportedMeetJson(rawJson, file.name);
  }

  if (lowerName.endsWith('.pdf')) {
    const extractedText = await extractTextFromPdfFile(file);
    return parseMeetManagerReport(extractedText, {
      sourceFileName: file.name,
      format: 'pdf',
    });
  }

  if (lowerName.endsWith('.csv')) {
    const rawCsv = await readTextFileWithEncodingFallback(file);
    return parseCsvMeetReport(rawCsv, file.name);
  }

  if (lowerName.endsWith('.txt') || file.type.startsWith('text/')) {
    const rawText = await readTextFileWithEncodingFallback(file);
    return parseMeetManagerReport(rawText, {
      sourceFileName: file.name,
      format: 'txt',
    });
  }

  throw new Error(
    'Formato no soportado. Subí un reporte en PDF, TXT, CSV o un JSON exportado.'
  );
}
