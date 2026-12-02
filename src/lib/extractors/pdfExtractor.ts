interface PositionedTextItem {
  text: string;
  x: number;
  y: number;
  width: number;
  fontHeight: number;
}

const ROW_Y_TOLERANCE = 2.5;

/**
 * Reconstruye líneas de texto preservando la estructura tabular de un PDF de HY-TEK Meet Manager
 * ordenando los fragmentos por coordenada vertical (Y descendente) y horizontal (X ascendente).
 */
export function reconstructLinesFromPdfItems(items: PositionedTextItem[]): string[] {
  const cleanItems = items.filter((item) => item.text.trim().length > 0);
  if (cleanItems.length === 0) {
    return [];
  }

  // Agrupar items cuya coordenada Y difiera en menos de ROW_Y_TOLERANCE puntos
  const rows: { y: number; items: PositionedTextItem[] }[] = [];

  for (const item of cleanItems) {
    const targetRow = rows.find((row) => Math.abs(row.y - item.y) <= ROW_Y_TOLERANCE);
    if (targetRow) {
      targetRow.items.push(item);
    } else {
      rows.push({ y: item.y, items: [item] });
    }
  }

  // En coordenadas PDF, Y mayor está más arriba en la página
  rows.sort((a, b) => b.y - a.y);

  return rows.map((row) => {
    row.items.sort((a, b) => a.x - b.x);
    let line = '';
    let previousEnd = 0;

    for (let i = 0; i < row.items.length; i += 1) {
      const current = row.items[i];
      if (i === 0) {
        line = current.text;
        previousEnd = current.x + current.width;
        continue;
      }

      const gap = current.x - previousEnd;
      const estimatedCharWidth = Math.max(current.fontHeight * 0.45, 3);

      if (gap > estimatedCharWidth * 2.2) {
        line += '  ' + current.text;
      } else if (gap > estimatedCharWidth * 0.25) {
        line += ' ' + current.text;
      } else {
        line += current.text;
      }

      previousEnd = Math.max(previousEnd, current.x + current.width);
    }

    return line.trimEnd();
  });
}

/**
 * Extrae el texto estructurado por líneas de un archivo PDF usando pdfjs-dist en el navegador.
 */
export async function extractTextFromPdfFile(file: File): Promise<string> {
  const pdfjsLib = await import('pdfjs-dist');
  if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
  }

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdfDocument = await loadingTask.promise;

  const allPageLines: string[] = [];

  for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber += 1) {
    const page = await pdfDocument.getPage(pageNumber);
    const textContent = await page.getTextContent();

    const positionedItems: PositionedTextItem[] = [];

    for (const item of textContent.items) {
      if (!('str' in item) || typeof item.str !== 'string') {
        continue;
      }
      const transform = Array.isArray(item.transform) ? item.transform : [1, 0, 0, 1, 0, 0];
      positionedItems.push({
        text: item.str,
        x: Number(transform[4]) || 0,
        y: Number(transform[5]) || 0,
        width: typeof item.width === 'number' ? item.width : 0,
        fontHeight: Math.abs(Number(transform[3]) || Number(transform[0]) || 10),
      });
    }

    const pageLines = reconstructLinesFromPdfItems(positionedItems);
    allPageLines.push(...pageLines, '');
  }

  return allPageLines.join('\n');
}
