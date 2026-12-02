export type GenderBranch = 'Hombres' | 'Mujeres' | 'Mixto';

export type ResultStatus = 'OK' | 'EXHIBITION' | 'DQ' | 'NS' | 'DNF' | 'SCR';

export type SourceFormat = 'pdf' | 'txt' | 'csv' | 'json' | 'sample';

export interface MeetMetadata {
  name: string;
  date: string;
  venue: string;
  softwareVersion?: string;
  sourceFileName?: string;
}

export interface CategoryRecord {
  label: string;
  timeDisplay: string;
  timeCentiseconds: number | null;
  holderName: string;
  club: string;
  date?: string;
}

export interface SwimmerResult {
  id: string;
  eventNumber: number;
  eventName: string;
  branch: GenderBranch;
  category: string;
  rank: number | null;
  isTie?: boolean;
  swimmerName: string;
  age: number | null;
  club: string;
  seedTimeDisplay: string;
  seedTimeCentiseconds: number | null;
  finalTimeDisplay: string;
  finalTimeCentiseconds: number | null;
  timeDiffCentiseconds: number | null;
  points: number;
  isRecordBroken: boolean;
  isExhibition: boolean;
  status: ResultStatus;
}

export interface CategoryGroup {
  id: string;
  branch: GenderBranch;
  ageGroup: string;
  ageRange: string;
  record: CategoryRecord | null;
  results: SwimmerResult[];
}

export interface SwimEvent {
  eventNumber: number;
  title: string;
  distance: string;
  stroke: string;
  branch: GenderBranch;
  categories: CategoryGroup[];
}

export interface ParseDiagnostics {
  totalLines: number;
  parsedResults: number;
  unparsedLines: string[];
  format: SourceFormat;
}

export interface MeetData {
  metadata: MeetMetadata;
  events: SwimEvent[];
  diagnostics?: ParseDiagnostics;
}

export interface ClubStanding {
  position: number;
  club: string;
  points: number;
  gold: number;
  silver: number;
  bronze: number;
  totalMedals: number;
  swimmerCount: number;
  scoredResultsCount: number;
}

export interface SwimmerProfile {
  key: string;
  name: string;
  club: string;
  age: number | null;
  totalPoints: number;
  gold: number;
  silver: number;
  bronze: number;
  recordsBroken: number;
  results: SwimmerResult[];
}

export interface TournamentRecordEntry {
  id: string;
  eventNumber: number;
  eventTitle: string;
  branch: GenderBranch;
  ageGroup: string;
  ageRange: string;
  record: CategoryRecord | null;
  brokenBy: SwimmerResult[];
}
