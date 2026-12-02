import type { ClubStanding, MeetData } from '@/types/meet';

interface MutableClubAccumulator {
  club: string;
  points: number;
  gold: number;
  silver: number;
  bronze: number;
  swimmers: Set<string>;
  scoredResultsCount: number;
}

function normalizeClubKey(club: string): string {
  return club
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Calcula la tabla de posiciones por clubes sumando puntos y medallas
 * de todos los resultados válidos (excluyendo exhibiciones y DQ/NS).
 */
export function calculateClubStandings(meet: MeetData): ClubStanding[] {
  const clubMap = new Map<string, MutableClubAccumulator>();

  for (const event of meet.events) {
    for (const category of event.categories) {
      for (const result of category.results) {
        const clubName = result.club.trim() || 'Sin club';
        const key = normalizeClubKey(clubName);

        let entry = clubMap.get(key);
        if (!entry) {
          entry = {
            club: clubName,
            points: 0,
            gold: 0,
            silver: 0,
            bronze: 0,
            swimmers: new Set<string>(),
            scoredResultsCount: 0,
          };
          clubMap.set(key, entry);
        }

        entry.swimmers.add(normalizeClubKey(result.swimmerName));

        if (result.isExhibition || result.status !== 'OK') {
          continue;
        }

        if (result.points > 0) {
          entry.points += result.points;
          entry.scoredResultsCount += 1;
        }

        if (result.rank === 1) {
          entry.gold += 1;
        } else if (result.rank === 2) {
          entry.silver += 1;
        } else if (result.rank === 3) {
          entry.bronze += 1;
        }
      }
    }
  }

  const standings: ClubStanding[] = Array.from(clubMap.values())
    .map((entry) => ({
      position: 0,
      club: entry.club,
      points: Math.round(entry.points * 100) / 100,
      gold: entry.gold,
      silver: entry.silver,
      bronze: entry.bronze,
      totalMedals: entry.gold + entry.silver + entry.bronze,
      swimmerCount: entry.swimmers.size,
      scoredResultsCount: entry.scoredResultsCount,
    }))
    .sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.gold !== a.gold) return b.gold - a.gold;
      if (b.silver !== a.silver) return b.silver - a.silver;
      if (b.bronze !== a.bronze) return b.bronze - a.bronze;
      return a.club.localeCompare(b.club, 'es');
    });

  return standings.map((standing, index) => ({
    ...standing,
    position: index + 1,
  }));
}
