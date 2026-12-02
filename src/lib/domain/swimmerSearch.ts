import type { MeetData, SwimmerProfile } from '@/types/meet';

export function normalizeSearchText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Agrupa todas las pruebas nadadas por cada nadador (nombre + club)
 * con totales de puntos, medallas y récords batidos.
 */
export function buildSwimmerProfiles(meet: MeetData): SwimmerProfile[] {
  const profileMap = new Map<string, SwimmerProfile>();

  for (const event of meet.events) {
    for (const category of event.categories) {
      for (const result of category.results) {
        const key = `${normalizeSearchText(result.swimmerName)}::${normalizeSearchText(result.club)}`;
        let profile = profileMap.get(key);

        if (!profile) {
          profile = {
            key,
            name: result.swimmerName,
            club: result.club,
            age: result.age,
            totalPoints: 0,
            gold: 0,
            silver: 0,
            bronze: 0,
            recordsBroken: 0,
            results: [],
          };
          profileMap.set(key, profile);
        }

        if (profile.age === null && result.age !== null) {
          profile.age = result.age;
        }

        profile.results.push(result);

        if (!result.isExhibition && result.status === 'OK') {
          profile.totalPoints =
            Math.round((profile.totalPoints + result.points) * 100) / 100;
          if (result.rank === 1) profile.gold += 1;
          else if (result.rank === 2) profile.silver += 1;
          else if (result.rank === 3) profile.bronze += 1;
        }

        if (result.isRecordBroken) {
          profile.recordsBroken += 1;
        }
      }
    }
  }

  return Array.from(profileMap.values())
    .map((profile) => ({
      ...profile,
      results: [...profile.results].sort((a, b) => a.eventNumber - b.eventNumber),
    }))
    .sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      return a.name.localeCompare(b.name, 'es');
    });
}

export function filterSwimmerProfiles(
  profiles: SwimmerProfile[],
  query: string,
  selectedClub: string
): SwimmerProfile[] {
  const normalizedQuery = normalizeSearchText(query);
  const normalizedClub = normalizeSearchText(selectedClub);

  return profiles.filter((profile) => {
    const matchesClub =
      !normalizedClub ||
      normalizedClub === 'todos' ||
      normalizeSearchText(profile.club) === normalizedClub;

    if (!matchesClub) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const haystack = `${normalizeSearchText(profile.name)} ${normalizeSearchText(profile.club)}`;
    return normalizedQuery
      .split(/\s+/)
      .every((term) => haystack.includes(term));
  });
}

export function getAvailableClubs(meet: MeetData): string[] {
  const clubSet = new Set<string>();
  for (const event of meet.events) {
    for (const category of event.categories) {
      for (const result of category.results) {
        if (result.club.trim()) {
          clubSet.add(result.club.trim());
        }
      }
    }
  }
  return Array.from(clubSet).sort((a, b) => a.localeCompare(b, 'es'));
}
