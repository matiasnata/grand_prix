import type { MeetData } from '@/types/meet';

/**
 * Lee un archivo de texto plano (TXT/CSV) detectando UTF-8 y haciendo fallback a Windows-1252
 * (muy común en exportaciones de HY-TEK Meet Manager en Windows en español).
 */
export async function readTextFileWithEncodingFallback(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const utf8Decoder = new TextDecoder('utf-8', { fatal: false });
  const utf8Text = utf8Decoder.decode(buffer);

  // Si contiene caracteres de reemplazo U+FFFD, reintentamos con windows-1252
  if (utf8Text.includes('\uFFFD')) {
    const latinDecoder = new TextDecoder('windows-1252');
    return latinDecoder.decode(buffer);
  }

  return utf8Text;
}

/**
 * Valida y carga un archivo JSON previamente exportado por esta aplicación.
 */
export function parseExportedMeetJson(rawJson: string, fileName?: string): MeetData {
  const parsed: unknown = JSON.parse(rawJson);
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !('metadata' in parsed) ||
    !('events' in parsed) ||
    !Array.isArray((parsed as MeetData).events)
  ) {
    throw new Error(
      'El archivo JSON no tiene el formato válido de resultados del Grand Prix Master.'
    );
  }

  const data = parsed as MeetData;
  const totalResults = data.events.reduce(
    (sum, event) =>
      sum + event.categories.reduce((catSum, cat) => catSum + cat.results.length, 0),
    0
  );

  return {
    ...data,
    metadata: {
      ...data.metadata,
      sourceFileName: fileName ?? data.metadata.sourceFileName,
    },
    diagnostics: {
      totalLines: data.diagnostics?.totalLines ?? totalResults,
      parsedResults: totalResults,
      unparsedLines: data.diagnostics?.unparsedLines ?? [],
      format: 'json',
    },
  };
}
