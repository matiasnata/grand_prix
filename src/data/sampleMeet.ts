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
  ResultStatus,
  SwimEvent,
  SwimmerResult,
} from '@/types/meet';

interface RawSampleRow {
  rank: number | null;
  isTie?: boolean;
  swimmerName: string;
  age: number;
  club: string;
  seedTime: string;
  finalTime: string;
  points: number;
  isRecordBroken?: boolean;
  isExhibition?: boolean;
  status?: ResultStatus;
}

function buildRecord(
  time: string,
  holderName: string,
  club: string,
  date: string,
  label = 'GPM'
): CategoryRecord {
  const normalized = normalizeTimeDisplay(time);
  return {
    label,
    timeDisplay: normalized,
    timeCentiseconds: parseSwimTimeToCentiseconds(normalized),
    holderName,
    club,
    date,
  };
}

function buildCategory(
  eventNumber: number,
  eventName: string,
  branch: GenderBranch,
  ageRange: string,
  record: CategoryRecord | null,
  rows: RawSampleRow[]
): CategoryGroup {
  const ageGroup = `${branch} ${ageRange}`;
  const results: SwimmerResult[] = rows.map((row, index) => {
    const seedDisplay = normalizeTimeDisplay(row.seedTime);
    const finalDisplay = normalizeTimeDisplay(row.finalTime);
    const seedCs = parseSwimTimeToCentiseconds(seedDisplay);
    const finalCs = parseSwimTimeToCentiseconds(finalDisplay);
    const status: ResultStatus =
      row.status ?? (row.isExhibition ? 'EXHIBITION' : 'OK');

    return {
      id: `e${eventNumber}-${branch.toLowerCase()}-${ageRange}-${index + 1}`,
      eventNumber,
      eventName,
      branch,
      category: ageRange,
      rank: row.rank,
      isTie: row.isTie,
      swimmerName: row.swimmerName,
      age: row.age,
      club: row.club,
      seedTimeDisplay: seedDisplay,
      seedTimeCentiseconds: seedCs,
      finalTimeDisplay: finalDisplay,
      finalTimeCentiseconds: finalCs,
      timeDiffCentiseconds: calculateTimeDiffCentiseconds(seedCs, finalCs),
      points: row.points,
      isRecordBroken: Boolean(row.isRecordBroken),
      isExhibition: Boolean(row.isExhibition),
      status,
    };
  });

  return {
    id: `cat-${eventNumber}-${branch.toLowerCase()}-${ageRange}`,
    branch,
    ageGroup,
    ageRange,
    record,
    results,
  };
}

const sampleEvents: SwimEvent[] = [
  {
    eventNumber: 1,
    title: 'Evento 1 - 50 CC Metro Estilo Libre',
    distance: '50 CC Metro',
    stroke: 'Estilo Libre',
    branch: 'Hombres',
    categories: [
      buildCategory(
        1,
        '50 CC Metro Estilo Libre',
        'Hombres',
        '18-24',
        buildRecord('24.42', 'Sosa, Agustín', 'Club Alemán de Quilmes', '18/05/2024'),
        [
          {
            rank: 1,
            swimmerName: 'Gómez, Facundo',
            age: 22,
            club: 'Juventud de Bernal',
            seedTime: '24.75',
            finalTime: '24.18',
            points: 9,
            isRecordBroken: true,
          },
          {
            rank: 2,
            swimmerName: 'Peralta, Nicolás',
            age: 21,
            club: 'Club Alemán de Quilmes',
            seedTime: '25.10',
            finalTime: '24.89',
            points: 7,
          },
          {
            rank: 3,
            swimmerName: 'Bustos, Tomás',
            age: 23,
            club: 'Argentinos de Quilmes',
            seedTime: '25.80',
            finalTime: '25.64',
            points: 6,
          },
          {
            rank: 4,
            swimmerName: 'Ríos, Ignacio',
            age: 20,
            club: 'Villa España',
            seedTime: 'NT',
            finalTime: '26.42',
            points: 5,
          },
        ]
      ),
      buildCategory(
        1,
        '50 CC Metro Estilo Libre',
        'Hombres',
        '25-29',
        buildRecord('24.90', 'Cabrera, Martín', 'Juventud de Bernal', '10/08/2023'),
        [
          {
            rank: 1,
            swimmerName: 'Martínez, Lucas',
            age: 28,
            club: 'Juventud de Bernal',
            seedTime: '25.25',
            finalTime: '24.96',
            points: 9,
          },
          {
            rank: 2,
            swimmerName: 'Ferreyra, Joaquín',
            age: 27,
            club: 'Sol de Mayo',
            seedTime: '25.40',
            finalTime: '25.31',
            points: 7,
          },
          {
            rank: 3,
            swimmerName: 'Ledesma, Ezequiel',
            age: 29,
            club: 'Club Social y Deportivo Nahuel',
            seedTime: '25.60',
            finalTime: '25.95',
            points: 6,
          },
          {
            rank: 4,
            swimmerName: 'Mendoza, Ramiro',
            age: 26,
            club: 'Club Alemán de Quilmes',
            seedTime: '26.80',
            finalTime: '26.35',
            points: 5,
          },
          {
            rank: null,
            swimmerName: 'Villalba, Bruno',
            age: 27,
            club: 'Villa España',
            seedTime: '27.15',
            finalTime: '26.88',
            points: 0,
            isExhibition: true,
          },
        ]
      ),
      buildCategory(
        1,
        '50 CC Metro Estilo Libre',
        'Hombres',
        '30-34',
        buildRecord('25.35', 'Vega, Hernán', 'Argentinos de Quilmes', '14/09/2024'),
        [
          {
            rank: 1,
            swimmerName: 'Vega, Hernán',
            age: 32,
            club: 'Argentinos de Quilmes',
            seedTime: '25.45',
            finalTime: '25.12',
            points: 9,
            isRecordBroken: true,
          },
          {
            rank: 2,
            isTie: true,
            swimmerName: 'Benítez, Matías',
            age: 33,
            club: 'Juventud de Bernal',
            seedTime: '26.15',
            finalTime: '25.84',
            points: 6.5,
          },
          {
            rank: 2,
            isTie: true,
            swimmerName: 'Salazar, Diego',
            age: 31,
            club: 'Club Alemán de Quilmes',
            seedTime: '25.90',
            finalTime: '25.84',
            points: 6.5,
          },
          {
            rank: 4,
            swimmerName: 'Acosta, Leandro',
            age: 34,
            club: 'Sol de Mayo',
            seedTime: '26.90',
            finalTime: '26.55',
            points: 5,
          },
          {
            rank: 5,
            swimmerName: 'Quiroga, Franco',
            age: 30,
            club: 'Club Social y Deportivo Nahuel',
            seedTime: '27.20',
            finalTime: '27.48',
            points: 4,
          },
        ]
      ),
      buildCategory(
        1,
        '50 CC Metro Estilo Libre',
        'Hombres',
        '40-44',
        buildRecord('26.70', 'Romero, Sebastián', 'Club Alemán de Quilmes', '22/06/2022'),
        [
          {
            rank: 1,
            swimmerName: 'Romero, Sebastián',
            age: 42,
            club: 'Club Alemán de Quilmes',
            seedTime: '27.10',
            finalTime: '26.92',
            points: 9,
          },
          {
            rank: 2,
            swimmerName: 'Alonso, Mariano',
            age: 41,
            club: 'Juventud de Bernal',
            seedTime: '27.85',
            finalTime: '27.40',
            points: 7,
          },
          {
            rank: 3,
            swimmerName: 'Paredes, Gustavo',
            age: 44,
            club: 'Villa España',
            seedTime: '28.50',
            finalTime: '28.22',
            points: 6,
          },
          {
            rank: null,
            swimmerName: 'Ortiz, Fernando',
            age: 43,
            club: 'Sol de Mayo',
            seedTime: '29.10',
            finalTime: 'DQ',
            points: 0,
            status: 'DQ',
          },
        ]
      ),
    ],
  },
  {
    eventNumber: 2,
    title: 'Evento 2 - 50 CC Metro Estilo Libre',
    distance: '50 CC Metro',
    stroke: 'Estilo Libre',
    branch: 'Mujeres',
    categories: [
      buildCategory(
        2,
        '50 CC Metro Estilo Libre',
        'Mujeres',
        '18-24',
        buildRecord('27.65', 'Suárez, Valentina', 'Club Alemán de Quilmes', '11/11/2023'),
        [
          {
            rank: 1,
            swimmerName: 'Suárez, Valentina',
            age: 23,
            club: 'Club Alemán de Quilmes',
            seedTime: '27.90',
            finalTime: '27.41',
            points: 9,
            isRecordBroken: true,
          },
          {
            rank: 2,
            swimmerName: 'Molina, Camila',
            age: 22,
            club: 'Juventud de Bernal',
            seedTime: '28.50',
            finalTime: '28.12',
            points: 7,
          },
          {
            rank: 3,
            swimmerName: 'Rojas, Sofía',
            age: 20,
            club: 'Club Social y Deportivo Nahuel',
            seedTime: '29.10',
            finalTime: '28.95',
            points: 6,
          },
          {
            rank: 4,
            swimmerName: 'Campos, Milagros',
            age: 24,
            club: 'Villa España',
            seedTime: 'NT',
            finalTime: '29.88',
            points: 5,
          },
        ]
      ),
      buildCategory(
        2,
        '50 CC Metro Estilo Libre',
        'Mujeres',
        '25-29',
        buildRecord('28.10', 'Herrera, Florencia', 'Argentinos de Quilmes', '15/06/2024'),
        [
          {
            rank: 1,
            swimmerName: 'Herrera, Florencia',
            age: 28,
            club: 'Argentinos de Quilmes',
            seedTime: '28.40',
            finalTime: '28.25',
            points: 9,
          },
          {
            rank: 2,
            swimmerName: 'Giménez, Lucía',
            age: 26,
            club: 'Sol de Mayo',
            seedTime: '29.05',
            finalTime: '28.69',
            points: 7,
          },
          {
            rank: 3,
            swimmerName: 'Castro, Julieta',
            age: 27,
            club: 'Juventud de Bernal',
            seedTime: '29.20',
            finalTime: '29.44',
            points: 6,
          },
          {
            rank: 4,
            swimmerName: 'Vargas, Agustina',
            age: 29,
            club: 'Club Náutico Quilmes',
            seedTime: '30.15',
            finalTime: '29.90',
            points: 5,
          },
        ]
      ),
      buildCategory(
        2,
        '50 CC Metro Estilo Libre',
        'Mujeres',
        '30-34',
        buildRecord('28.75', 'Fernández, Carolina', 'Sol de Mayo', '09/09/2023'),
        [
          {
            rank: 1,
            swimmerName: 'Fernández, Carolina',
            age: 33,
            club: 'Sol de Mayo',
            seedTime: '29.10',
            finalTime: '28.92',
            points: 9,
          },
          {
            rank: 2,
            swimmerName: 'Álvarez, Romina',
            age: 31,
            club: 'Club Social y Deportivo Nahuel',
            seedTime: '29.80',
            finalTime: '29.35',
            points: 7,
          },
          {
            rank: 3,
            swimmerName: 'Duarte, Belén',
            age: 34,
            club: 'Club Alemán de Quilmes',
            seedTime: '30.00',
            finalTime: '29.87',
            points: 6,
          },
          {
            rank: 4,
            swimmerName: 'Navarro, Paula',
            age: 32,
            club: 'Argentinos de Quilmes',
            seedTime: '30.50',
            finalTime: '30.72',
            points: 5,
          },
        ]
      ),
    ],
  },
  {
    eventNumber: 3,
    title: 'Evento 3 - 50 CC Metro Pecho',
    distance: '50 CC Metro',
    stroke: 'Pecho',
    branch: 'Hombres',
    categories: [
      buildCategory(
        3,
        '50 CC Metro Pecho',
        'Hombres',
        '25-29',
        buildRecord('30.80', 'Ledesma, Ezequiel', 'Club Social y Deportivo Nahuel', '14/09/2024'),
        [
          {
            rank: 1,
            swimmerName: 'Ledesma, Ezequiel',
            age: 29,
            club: 'Club Social y Deportivo Nahuel',
            seedTime: '31.10',
            finalTime: '30.48',
            points: 9,
            isRecordBroken: true,
          },
          {
            rank: 2,
            swimmerName: 'Martínez, Lucas',
            age: 28,
            club: 'Juventud de Bernal',
            seedTime: '31.95',
            finalTime: '31.52',
            points: 7,
          },
          {
            rank: 3,
            swimmerName: 'Mendoza, Ramiro',
            age: 26,
            club: 'Club Alemán de Quilmes',
            seedTime: '32.40',
            finalTime: '32.19',
            points: 6,
          },
          {
            rank: 4,
            swimmerName: 'Ferreyra, Joaquín',
            age: 27,
            club: 'Sol de Mayo',
            seedTime: '33.10',
            finalTime: '33.34',
            points: 5,
          },
        ]
      ),
      buildCategory(
        3,
        '50 CC Metro Pecho',
        'Hombres',
        '30-34',
        buildRecord('31.45', 'Salazar, Diego', 'Club Alemán de Quilmes', '18/05/2024'),
        [
          {
            rank: 1,
            swimmerName: 'Salazar, Diego',
            age: 31,
            club: 'Club Alemán de Quilmes',
            seedTime: '31.80',
            finalTime: '31.66',
            points: 9,
          },
          {
            rank: 2,
            swimmerName: 'Benítez, Matías',
            age: 33,
            club: 'Juventud de Bernal',
            seedTime: '32.50',
            finalTime: '32.04',
            points: 7,
          },
          {
            rank: 3,
            swimmerName: 'Acosta, Leandro',
            age: 34,
            club: 'Sol de Mayo',
            seedTime: '33.25',
            finalTime: '32.98',
            points: 6,
          },
          {
            rank: 4,
            swimmerName: 'Quiroga, Franco',
            age: 30,
            club: 'Club Social y Deportivo Nahuel',
            seedTime: '34.10',
            finalTime: '33.85',
            points: 5,
          },
        ]
      ),
      buildCategory(
        3,
        '50 CC Metro Pecho',
        'Hombres',
        '40-44',
        buildRecord('33.20', 'Paredes, Gustavo', 'Villa España', '12/10/2023'),
        [
          {
            rank: 1,
            swimmerName: 'Paredes, Gustavo',
            age: 44,
            club: 'Villa España',
            seedTime: '33.60',
            finalTime: '33.42',
            points: 9,
          },
          {
            rank: 2,
            swimmerName: 'Alonso, Mariano',
            age: 41,
            club: 'Juventud de Bernal',
            seedTime: '34.30',
            finalTime: '33.95',
            points: 7,
          },
          {
            rank: 3,
            swimmerName: 'Romero, Sebastián',
            age: 42,
            club: 'Club Alemán de Quilmes',
            seedTime: '34.80',
            finalTime: '34.90',
            points: 6,
          },
        ]
      ),
    ],
  },
  {
    eventNumber: 4,
    title: 'Evento 4 - 50 CC Metro Pecho',
    distance: '50 CC Metro',
    stroke: 'Pecho',
    branch: 'Mujeres',
    categories: [
      buildCategory(
        4,
        '50 CC Metro Pecho',
        'Mujeres',
        '25-29',
        buildRecord('35.40', 'Giménez, Lucía', 'Sol de Mayo', '15/06/2024'),
        [
          {
            rank: 1,
            swimmerName: 'Giménez, Lucía',
            age: 26,
            club: 'Sol de Mayo',
            seedTime: '35.80',
            finalTime: '35.51',
            points: 9,
          },
          {
            rank: 2,
            swimmerName: 'Castro, Julieta',
            age: 27,
            club: 'Juventud de Bernal',
            seedTime: '36.45',
            finalTime: '36.12',
            points: 7,
          },
          {
            rank: 3,
            swimmerName: 'Herrera, Florencia',
            age: 28,
            club: 'Argentinos de Quilmes',
            seedTime: '36.90',
            finalTime: '36.75',
            points: 6,
          },
          {
            rank: 4,
            swimmerName: 'Vargas, Agustina',
            age: 29,
            club: 'Club Náutico Quilmes',
            seedTime: '37.80',
            finalTime: '37.40',
            points: 5,
          },
        ]
      ),
      buildCategory(
        4,
        '50 CC Metro Pecho',
        'Mujeres',
        '35-39',
        buildRecord('36.85', 'Ibáñez, Verónica', 'Villa España', '20/07/2023'),
        [
          {
            rank: 1,
            swimmerName: 'Ibáñez, Verónica',
            age: 37,
            club: 'Villa España',
            seedTime: '37.10',
            finalTime: '36.94',
            points: 9,
          },
          {
            rank: 2,
            swimmerName: 'Morales, Natalia',
            age: 36,
            club: 'Juventud de Bernal',
            seedTime: '38.00',
            finalTime: '37.62',
            points: 7,
          },
          {
            rank: 3,
            swimmerName: 'Silva, Lorena',
            age: 38,
            club: 'Club Social y Deportivo Nahuel',
            seedTime: '38.75',
            finalTime: '38.48',
            points: 6,
          },
        ]
      ),
    ],
  },
  {
    eventNumber: 5,
    title: 'Evento 5 - 100 CC Metro Combinado',
    distance: '100 CC Metro',
    stroke: 'Combinado',
    branch: 'Hombres',
    categories: [
      buildCategory(
        5,
        '100 CC Metro Combinado',
        'Hombres',
        '25-29',
        buildRecord('1:02.40', 'Martínez, Lucas', 'Juventud de Bernal', '18/05/2024'),
        [
          {
            rank: 1,
            swimmerName: 'Martínez, Lucas',
            age: 28,
            club: 'Juventud de Bernal',
            seedTime: '1:02.85',
            finalTime: '1:01.94',
            points: 9,
            isRecordBroken: true,
          },
          {
            rank: 2,
            swimmerName: 'Ledesma, Ezequiel',
            age: 29,
            club: 'Club Social y Deportivo Nahuel',
            seedTime: '1:04.20',
            finalTime: '1:03.68',
            points: 7,
          },
          {
            rank: 3,
            swimmerName: 'Ferreyra, Joaquín',
            age: 27,
            club: 'Sol de Mayo',
            seedTime: '1:05.10',
            finalTime: '1:04.85',
            points: 6,
          },
          {
            rank: null,
            swimmerName: 'Mendoza, Ramiro',
            age: 26,
            club: 'Club Alemán de Quilmes',
            seedTime: '1:06.50',
            finalTime: 'NS',
            points: 0,
            status: 'NS',
          },
        ]
      ),
      buildCategory(
        5,
        '100 CC Metro Combinado',
        'Hombres',
        '30-34',
        buildRecord('1:04.10', 'Vega, Hernán', 'Argentinos de Quilmes', '14/09/2024'),
        [
          {
            rank: 1,
            swimmerName: 'Vega, Hernán',
            age: 32,
            club: 'Argentinos de Quilmes',
            seedTime: '1:04.50',
            finalTime: '1:04.22',
            points: 9,
          },
          {
            rank: 2,
            swimmerName: 'Salazar, Diego',
            age: 31,
            club: 'Club Alemán de Quilmes',
            seedTime: '1:05.80',
            finalTime: '1:05.15',
            points: 7,
          },
          {
            rank: 3,
            swimmerName: 'Benítez, Matías',
            age: 33,
            club: 'Juventud de Bernal',
            seedTime: '1:06.40',
            finalTime: '1:05.98',
            points: 6,
          },
          {
            rank: 4,
            swimmerName: 'Acosta, Leandro',
            age: 34,
            club: 'Sol de Mayo',
            seedTime: '1:08.00',
            finalTime: '1:08.45',
            points: 5,
          },
        ]
      ),
    ],
  },
  {
    eventNumber: 6,
    title: 'Evento 6 - 100 CC Metro Combinado',
    distance: '100 CC Metro',
    stroke: 'Combinado',
    branch: 'Mujeres',
    categories: [
      buildCategory(
        6,
        '100 CC Metro Combinado',
        'Mujeres',
        '18-24',
        buildRecord('1:09.80', 'Suárez, Valentina', 'Club Alemán de Quilmes', '11/11/2023'),
        [
          {
            rank: 1,
            swimmerName: 'Suárez, Valentina',
            age: 23,
            club: 'Club Alemán de Quilmes',
            seedTime: '1:10.20',
            finalTime: '1:09.95',
            points: 9,
          },
          {
            rank: 2,
            swimmerName: 'Molina, Camila',
            age: 22,
            club: 'Juventud de Bernal',
            seedTime: '1:12.40',
            finalTime: '1:11.65',
            points: 7,
          },
          {
            rank: 3,
            swimmerName: 'Rojas, Sofía',
            age: 20,
            club: 'Club Social y Deportivo Nahuel',
            seedTime: '1:14.10',
            finalTime: '1:13.80',
            points: 6,
          },
        ]
      ),
      buildCategory(
        6,
        '100 CC Metro Combinado',
        'Mujeres',
        '30-34',
        buildRecord('1:12.90', 'Fernández, Carolina', 'Sol de Mayo', '09/09/2023'),
        [
          {
            rank: 1,
            swimmerName: 'Fernández, Carolina',
            age: 33,
            club: 'Sol de Mayo',
            seedTime: '1:13.40',
            finalTime: '1:13.05',
            points: 9,
          },
          {
            rank: 2,
            swimmerName: 'Álvarez, Romina',
            age: 31,
            club: 'Club Social y Deportivo Nahuel',
            seedTime: '1:15.20',
            finalTime: '1:14.62',
            points: 7,
          },
          {
            rank: 3,
            swimmerName: 'Duarte, Belén',
            age: 34,
            club: 'Club Alemán de Quilmes',
            seedTime: '1:16.50',
            finalTime: '1:16.10',
            points: 6,
          },
          {
            rank: 4,
            swimmerName: 'Navarro, Paula',
            age: 32,
            club: 'Argentinos de Quilmes',
            seedTime: '1:18.00',
            finalTime: '1:17.44',
            points: 5,
          },
        ]
      ),
    ],
  },
  {
    eventNumber: 7,
    title: 'Evento 7 - 50 CC Metro Espalda',
    distance: '50 CC Metro',
    stroke: 'Espalda',
    branch: 'Hombres',
    categories: [
      buildCategory(
        7,
        '50 CC Metro Espalda',
        'Hombres',
        '18-24',
        buildRecord('28.15', 'Peralta, Nicolás', 'Club Alemán de Quilmes', '18/05/2024'),
        [
          {
            rank: 1,
            swimmerName: 'Peralta, Nicolás',
            age: 21,
            club: 'Club Alemán de Quilmes',
            seedTime: '28.50',
            finalTime: '28.24',
            points: 9,
          },
          {
            rank: 2,
            swimmerName: 'Gómez, Facundo',
            age: 22,
            club: 'Juventud de Bernal',
            seedTime: '29.10',
            finalTime: '28.76',
            points: 7,
          },
          {
            rank: 3,
            swimmerName: 'Bustos, Tomás',
            age: 23,
            club: 'Argentinos de Quilmes',
            seedTime: '29.85',
            finalTime: '29.60',
            points: 6,
          },
          {
            rank: 4,
            swimmerName: 'Ríos, Ignacio',
            age: 20,
            club: 'Villa España',
            seedTime: '30.90',
            finalTime: '30.44',
            points: 5,
          },
        ]
      ),
      buildCategory(
        7,
        '50 CC Metro Espalda',
        'Hombres',
        '30-34',
        buildRecord('29.90', 'Benítez, Matías', 'Juventud de Bernal', '10/08/2023'),
        [
          {
            rank: 1,
            swimmerName: 'Benítez, Matías',
            age: 33,
            club: 'Juventud de Bernal',
            seedTime: '30.20',
            finalTime: '29.95',
            points: 9,
          },
          {
            rank: 2,
            swimmerName: 'Vega, Hernán',
            age: 32,
            club: 'Argentinos de Quilmes',
            seedTime: '30.65',
            finalTime: '30.31',
            points: 7,
          },
          {
            rank: 3,
            swimmerName: 'Quiroga, Franco',
            age: 30,
            club: 'Club Social y Deportivo Nahuel',
            seedTime: '31.40',
            finalTime: '31.82',
            points: 6,
          },
        ]
      ),
    ],
  },
];

const totalSampleResults = sampleEvents.reduce(
  (acc, event) =>
    acc + event.categories.reduce((catAcc, cat) => catAcc + cat.results.length, 0),
  0
);

export const SAMPLE_MEET_DATA: MeetData = {
  metadata: {
    name: 'Grand Prix Master 2025 - 3ª Fecha',
    date: '14/06/2025',
    venue: 'Club Juventud de Bernal (Pileta 25m)',
    softwareVersion: "HY-TEK's MEET MANAGER 7.0",
    sourceFileName: 'datos-ejemplo-grand-prix-master.json',
  },
  events: sampleEvents,
  diagnostics: {
    totalLines: totalSampleResults,
    parsedResults: totalSampleResults,
    unparsedLines: [],
    format: 'sample',
  },
};
