import { describe, expect, it } from 'vitest';
import {
  parseCsvMeetReport,
  parseMeetManagerReport,
} from '@/lib/parser/meetManagerParser';
import {
  calculateTimeDiffCentiseconds,
  formatTimeDiff,
  parseSwimTimeToCentiseconds,
} from '@/lib/parser/timeUtils';
import { reconstructLinesFromPdfItems } from '@/lib/extractors/pdfExtractor';

const SAMPLE_HYTEK_REPORT = `
HY-TEK's MEET MANAGER 7.0 - 10:35 PM  14/06/2025  Page 1
GRAND PRIX MASTER 2025 - FECHA 3
Club Juventud de Bernal - 14/06/2025
Resultados

Evento 1  Hombres 18-24 50 CC Metro Estilo Libre
GPM: 24.42  R  18/05/2024  Sosa, Agustín - Club Alemán de Quilmes
  Nombre                   Edad Equipo                     T. Sembrado   T. Final   Puntos
==========================================================================================
  1 Gómez, Facundo           22 Juventud de Bernal               24.75      24.18 R      9
  2 Peralta, Nicolás         21 Club Alemán de Quilmes           25.10      24.89        7
  3 Bustos, Tomás            23 Argentinos de Quilmes            25.80      25.64        6
  4 Ríos, Ignacio            20 Villa España                        NT      26.42        5

Evento 1  Hombres 25-29 50 CC Metro Estilo Libre
GPM: 24.90  *  10/08/2023  Cabrera, Martín (Juventud de Bernal)
  Nombre                   Edad Equipo                     T. Sembrado   T. Final   Puntos
==========================================================================================
  1 Martínez, Lucas          28 Juventud de Bernal               25.25      24.96        9
 *2 Benítez, Matías          27 Sol de Mayo                      25.60      25.40        6.5
 *2 Salazar, Diego           29 Club Alemán de Quilmes           25.40      25.40        6.5
--- Villalba, Bruno          27 Villa España                     27.15     x26.88
--- Ortiz, Fernando          28 Club Social y Deportivo Nahuel   28.10         DQ
--- Mendoza, Ramiro          26 Argentinos de Quilmes            27.90         NS

HY-TEK's MEET MANAGER 7.0 - 10:35 PM  14/06/2025  Page 2
Evento 5  Mujeres 30-34 100 CC Metro Combinado
Torneo: 1:12.90  R  09/09/2023  Fernández, Carolina - Sol de Mayo
  Nombre                   Edad Equipo                     T. Sembrado   T. Final   Puntos
==========================================================================================
  1 Fernández, Carolina      33 Sol de Mayo                    1:13.40    1:12.55R       9
      33.10     1:12.55 (39.45)
  2 Álvarez, Romina          31 Club Social y Deportivo Nahuel 1:15,20    1:14,62        7
`;

describe('timeUtils', () => {
  it('convierte tiempos en segundos y minutos a centésimas', () => {
    expect(parseSwimTimeToCentiseconds('24.18')).toBe(2418);
    expect(parseSwimTimeToCentiseconds('24,18')).toBe(2418);
    expect(parseSwimTimeToCentiseconds('1:04.22')).toBe(6422);
    expect(parseSwimTimeToCentiseconds('x26.88')).toBe(2688);
    expect(parseSwimTimeToCentiseconds('24.18R')).toBe(2418);
    expect(parseSwimTimeToCentiseconds('NT')).toBeNull();
    expect(parseSwimTimeToCentiseconds('DQ')).toBeNull();
  });

  it('calcula y formatea diferencias respecto al tiempo de sembrado', () => {
    const diffImprove = calculateTimeDiffCentiseconds(2475, 2418);
    expect(diffImprove).toBe(-57);
    expect(formatTimeDiff(diffImprove)).toBe('-0.57s');

    const diffSlower = calculateTimeDiffCentiseconds(2540, 2595);
    expect(diffSlower).toBe(55);
    expect(formatTimeDiff(diffSlower)).toBe('+0.55s');

    expect(formatTimeDiff(null)).toBeNull();
  });
});

describe('parseMeetManagerReport', () => {
  it('extrae encabezado, eventos, categorías, récords y resultados con casos borde', () => {
    const data = parseMeetManagerReport(SAMPLE_HYTEK_REPORT, {
      sourceFileName: 'grand-prix-fecha3.txt',
      format: 'txt',
    });

    expect(data.metadata.name).toBe('GRAND PRIX MASTER 2025 - FECHA 3');
    expect(data.metadata.date).toBe('14/06/2025');
    expect(data.metadata.venue).toBe('Club Juventud de Bernal');
    expect(data.metadata.softwareVersion).toBe("HY-TEK's MEET MANAGER 7.0");

    // Evento 1 (con 2 categorías agrupadas) y Evento 5 (Mujeres)
    expect(data.events).toHaveLength(2);
    const event1 = data.events[0];
    expect(event1.eventNumber).toBe(1);
    expect(event1.categories).toHaveLength(2);

    const cat1824 = event1.categories[0];
    expect(cat1824.ageGroup).toBe('Hombres 18-24');
    expect(cat1824.record).toMatchObject({
      label: 'GPM',
      timeDisplay: '24.42',
      holderName: 'Sosa, Agustín',
      club: 'Club Alemán de Quilmes',
      date: '18/05/2024',
    });
    expect(cat1824.results).toHaveLength(4);

    // Récord batido ("R") y mejora respecto al sembrado
    const winner = cat1824.results[0];
    expect(winner.rank).toBe(1);
    expect(winner.swimmerName).toBe('Gómez, Facundo');
    expect(winner.age).toBe(22);
    expect(winner.club).toBe('Juventud de Bernal');
    expect(winner.finalTimeDisplay).toBe('24.18');
    expect(winner.isRecordBroken).toBe(true);
    expect(winner.points).toBe(9);
    expect(winner.timeDiffCentiseconds).toBe(-57);

    // Tiempo sembrado NT
    const ntSwimmer = cat1824.results[3];
    expect(ntSwimmer.seedTimeDisplay).toBe('NT');
    expect(ntSwimmer.timeDiffCentiseconds).toBeNull();

    // Categoría 25-29: empates (*2), exhibición (x), DQ y NS
    const cat2529 = event1.categories[1];
    expect(cat2529.record?.holderName).toBe('Cabrera, Martín');
    expect(cat2529.record?.club).toBe('Juventud de Bernal');
    expect(cat2529.results).toHaveLength(6);

    expect(cat2529.results[1].rank).toBe(2);
    expect(cat2529.results[1].isTie).toBe(true);
    expect(cat2529.results[1].points).toBe(6.5);

    const exhibition = cat2529.results[3];
    expect(exhibition.isExhibition).toBe(true);
    expect(exhibition.status).toBe('EXHIBITION');
    expect(exhibition.rank).toBeNull();
    expect(exhibition.points).toBe(0);
    expect(exhibition.finalTimeDisplay).toBe('26.88');

    const dq = cat2529.results[4];
    expect(dq.status).toBe('DQ');
    expect(dq.rank).toBeNull();
    expect(dq.points).toBe(0);

    const ns = cat2529.results[5];
    expect(ns.status).toBe('NS');

    // Evento 5: splits ignorados, R pegada al tiempo y coma decimal
    const event5 = data.events[1];
    expect(event5.branch).toBe('Mujeres');
    expect(event5.categories[0].results).toHaveLength(2);
    expect(event5.categories[0].results[0].isRecordBroken).toBe(true);
    expect(event5.categories[0].results[0].finalTimeDisplay).toBe('1:12.55');
    expect(event5.categories[0].results[1].finalTimeDisplay).toBe('1:14.62');
    expect(data.diagnostics?.unparsedLines).toHaveLength(0);
  });

  it('soporta formato con subencabezados de categoría separados del evento', () => {
    const report = `
GRAND PRIX MASTER
Evento 3 - 50 CC Metro Pecho
Hombres 30-34
GPM: 31.45 18/05/2024 Salazar, Diego - Club Alemán de Quilmes
  1 Salazar, Diego  31  Club Alemán de Quilmes  31.80  31.66  9
Mujeres 30-34
  1 Fernández, Carolina  33  Sol de Mayo  36.10  35.90  9
`;
    const parsed = parseMeetManagerReport(report);
    expect(parsed.events).toHaveLength(1);
    expect(parsed.events[0].categories).toHaveLength(2);
    expect(parsed.events[0].categories[0].ageGroup).toBe('Hombres 30-34');
    expect(parsed.events[0].categories[1].ageGroup).toBe('Mujeres 30-34');
  });
});

describe('parseCsvMeetReport', () => {
  it('importa correctamente un archivo CSV con separador punto y coma', () => {
    const csv = [
      'Evento;Rama;Categoria;Puesto;Nombre;Edad;Club;Sembrado;Final;Puntos',
      'Evento 1 - 50 Libre;Hombres;25-29;1;Martínez, Lucas;28;Juventud de Bernal;25.25;24.80 R;9',
      'Evento 1 - 50 Libre;Hombres;25-29;---;Villalba, Bruno;27;Villa España;27.15;x26.88;0',
    ].join('\n');

    const parsed = parseCsvMeetReport(csv, 'resultados.csv');
    expect(parsed.events).toHaveLength(1);
    expect(parsed.events[0].categories[0].results).toHaveLength(2);
    expect(parsed.events[0].categories[0].results[0].isRecordBroken).toBe(true);
    expect(parsed.events[0].categories[0].results[1].isExhibition).toBe(true);
  });
});

describe('reconstructLinesFromPdfItems', () => {
  it('agrupa tokens por fila Y y los ordena por X insertando separadores de columna', () => {
    const lines = reconstructLinesFromPdfItems([
      { text: '24.18 R', x: 420, y: 700, width: 35, fontHeight: 10 },
      { text: '1', x: 30, y: 700.5, width: 8, fontHeight: 10 },
      { text: 'Gómez, Facundo', x: 52, y: 700, width: 80, fontHeight: 10 },
      { text: '22', x: 180, y: 700, width: 12, fontHeight: 10 },
      { text: 'Juventud de Bernal', x: 210, y: 700, width: 95, fontHeight: 10 },
      { text: '24.75', x: 350, y: 700, width: 28, fontHeight: 10 },
      { text: '9', x: 490, y: 700, width: 8, fontHeight: 10 },
      { text: 'Evento 1  Hombres 18-24 50 CC Metro Estilo Libre', x: 30, y: 740, width: 250, fontHeight: 11 },
    ]);

    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('Evento 1');
    expect(lines[1]).toContain('1');
    expect(lines[1]).toContain('Gómez, Facundo');
    expect(lines[1]).toContain('24.18 R');
  });
});
