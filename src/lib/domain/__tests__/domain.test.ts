import { describe, expect, it } from 'vitest';
import { SAMPLE_MEET_DATA } from '@/data/sampleMeet';
import { calculateClubStandings } from '@/lib/domain/clubStandings';
import {
  buildSwimmerProfiles,
  filterSwimmerProfiles,
} from '@/lib/domain/swimmerSearch';
import {
  getBrokenRecords,
  getTournamentRecords,
} from '@/lib/domain/tournamentRecords';

describe('domain calculations', () => {
  it('calcula la tabla de clubes sumando puntos y medallas correctamente', () => {
    const standings = calculateClubStandings(SAMPLE_MEET_DATA);
    expect(standings.length).toBeGreaterThanOrEqual(6);
    expect(standings[0].position).toBe(1);
    expect(standings[0].points).toBeGreaterThan(0);

    // Verificar orden descendente por puntos
    for (let i = 1; i < standings.length; i += 1) {
      expect(standings[i - 1].points).toBeGreaterThanOrEqual(standings[i].points);
    }

    // Todos los clubes principales solicitados están presentes
    const clubNames = standings.map((s) => s.club);
    expect(clubNames).toContain('Juventud de Bernal');
    expect(clubNames).toContain('Club Alemán de Quilmes');
    expect(clubNames).toContain('Argentinos de Quilmes');
    expect(clubNames).toContain('Sol de Mayo');
    expect(clubNames).toContain('Club Social y Deportivo Nahuel');
    expect(clubNames).toContain('Villa España');
  });

  it('permite buscar nadadores ignorando tildes y filtrando por club', () => {
    const profiles = buildSwimmerProfiles(SAMPLE_MEET_DATA);
    const lucasMatches = filterSwimmerProfiles(profiles, 'martinez lucas', 'todos');
    expect(lucasMatches).toHaveLength(1);
    expect(lucasMatches[0].name).toBe('Martínez, Lucas');
    expect(lucasMatches[0].results.length).toBe(3);
    expect(lucasMatches[0].recordsBroken).toBe(1);

    const bernalProfiles = filterSwimmerProfiles(profiles, '', 'Juventud de Bernal');
    expect(bernalProfiles.length).toBeGreaterThan(3);
    expect(bernalProfiles.every((p) => p.club === 'Juventud de Bernal')).toBe(true);
  });

  it('identifica los récords de categoría y los récords batidos en la jornada', () => {
    const records = getTournamentRecords(SAMPLE_MEET_DATA);
    expect(records.length).toBeGreaterThan(10);

    const broken = getBrokenRecords(SAMPLE_MEET_DATA);
    expect(broken).toHaveLength(5);
    expect(broken.every((b) => (b.improvementCentiseconds ?? 0) < 0)).toBe(true);
  });
});
