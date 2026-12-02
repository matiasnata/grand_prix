import type { GenderBranch, MeetData, SwimEvent } from '@/types/meet';
import { buildSwimmerProfiles, getAvailableClubs } from '@/lib/domain/swimmerSearch';
import { getBrokenRecords } from '@/lib/domain/tournamentRecords';

export interface MeetOverviewStats {
  totalEvents: number;
  totalSwimmers: number;
  totalClubs: number;
  totalResults: number;
  recordsBrokenCount: number;
}

export function getEventKey(event: SwimEvent): string {
  return `${event.eventNumber}-${event.branch}`;
}

export function getAvailableCategories(
  events: SwimEvent[],
  selectedEventKey: string,
  selectedBranch: GenderBranch | 'Todas'
): string[] {
  const categories = new Set<string>();

  for (const event of events) {
    if (selectedEventKey !== 'todos' && getEventKey(event) !== selectedEventKey) {
      continue;
    }
    for (const category of event.categories) {
      if (selectedBranch !== 'Todas' && category.branch !== selectedBranch) {
        continue;
      }
      categories.add(category.ageRange);
    }
  }

  return Array.from(categories).sort((a, b) => {
    const numA = Number.parseInt(a, 10);
    const numB = Number.parseInt(b, 10);
    if (Number.isFinite(numA) && Number.isFinite(numB)) {
      return numA - numB;
    }
    return a.localeCompare(b, 'es');
  });
}

export function filterEvents(
  events: SwimEvent[],
  selectedEventKey: string,
  selectedBranch: GenderBranch | 'Todas',
  selectedCategory: string
): SwimEvent[] {
  return events
    .filter((event) => selectedEventKey === 'todos' || getEventKey(event) === selectedEventKey)
    .map((event) => ({
      ...event,
      categories: event.categories.filter((category) => {
        const matchesBranch =
          selectedBranch === 'Todas' || category.branch === selectedBranch;
        const matchesCategory =
          selectedCategory === 'todas' || category.ageRange === selectedCategory;
        return matchesBranch && matchesCategory;
      }),
    }))
    .filter((event) => event.categories.length > 0);
}

export function getMeetOverviewStats(meet: MeetData): MeetOverviewStats {
  let totalResults = 0;
  for (const event of meet.events) {
    for (const category of event.categories) {
      totalResults += category.results.length;
    }
  }

  return {
    totalEvents: meet.events.length,
    totalSwimmers: buildSwimmerProfiles(meet).length,
    totalClubs: getAvailableClubs(meet).length,
    totalResults,
    recordsBrokenCount: getBrokenRecords(meet).length,
  };
}
