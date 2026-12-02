import type {
  CategoryRecord,
  GenderBranch,
  MeetData,
  SwimmerResult,
  TournamentRecordEntry,
} from '@/types/meet';

export interface BrokenRecordHighlight {
  id: string;
  eventNumber: number;
  eventTitle: string;
  branch: GenderBranch;
  ageGroup: string;
  ageRange: string;
  result: SwimmerResult;
  previousRecord: CategoryRecord | null;
  improvementCentiseconds: number | null;
}

export function getTournamentRecords(meet: MeetData): TournamentRecordEntry[] {
  const entries: TournamentRecordEntry[] = [];

  for (const event of meet.events) {
    for (const category of event.categories) {
      const brokenBy = category.results.filter((result) => result.isRecordBroken);
      if (category.record || brokenBy.length > 0) {
        entries.push({
          id: `${event.eventNumber}-${category.id}`,
          eventNumber: event.eventNumber,
          eventTitle: event.title,
          branch: category.branch,
          ageGroup: category.ageGroup,
          ageRange: category.ageRange,
          record: category.record,
          brokenBy,
        });
      }
    }
  }

  return entries;
}

export function getBrokenRecords(meet: MeetData): BrokenRecordHighlight[] {
  const broken: BrokenRecordHighlight[] = [];

  for (const event of meet.events) {
    for (const category of event.categories) {
      for (const result of category.results) {
        if (!result.isRecordBroken) {
          continue;
        }

        const previousCs = category.record?.timeCentiseconds ?? null;
        const improvementCentiseconds =
          previousCs !== null && result.finalTimeCentiseconds !== null
            ? result.finalTimeCentiseconds - previousCs
            : null;

        broken.push({
          id: `broken-${result.id}`,
          eventNumber: event.eventNumber,
          eventTitle: event.title,
          branch: category.branch,
          ageGroup: category.ageGroup,
          ageRange: category.ageRange,
          result,
          previousRecord: category.record,
          improvementCentiseconds,
        });
      }
    }
  }

  return broken;
}
