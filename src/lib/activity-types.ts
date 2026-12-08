/** Shapes returned by the /api/* functions and read by the activity cards. */

/** One square of a heat-map. */
export interface HeatDay {
  date: string;
  /** 0 (none) to 4 (most). */
  level: 0 | 1 | 2 | 3 | 4;
}

export interface ContributionDay extends HeatDay {
  count: number;
}

export interface GitHubActivity {
  username: string;
  total: number;
  currentStreak: number;
  longestStreak: number;
  /** Columns of 7 days (Sunday first), oldest week first. */
  weeks: ContributionDay[][];
  fetchedAt: string;
}

export interface CodingDay extends HeatDay {
  seconds: number;
}

export interface WakaTimeActivity {
  username: string;
  /** Columns of 7 days (Sunday first), oldest week first, covering the share link's range. */
  weeks: CodingDay[][];
  /** Days in the share link's range. */
  rangeDays: number;
  totalSeconds: number;
  /** Consecutive days with coding time. */
  currentStreak: number;
  longestStreak: number;
  fetchedAt: string;
}

/** One run in public/data/runs.json: a route shape, never coordinates. */
export interface RunShape {
  /** Local date of the run, YYYY-MM-DD. */
  date: string;
  distanceMeters: number;
  /** SVG path in a 0 0 100 100 box; start and end trimmed for privacy. */
  path: string;
  /** The activity on Strava. */
  url?: string;
}

/** A personal record: a best effort over a distance, or the longest run. */
export interface RunRecord {
  key: string;
  label: string;
  distanceMeters: number;
  /** Fastest time over the distance; absent for "Longest run". */
  seconds?: number;
  /** Local date, YYYY-MM-DD. */
  date: string;
  /** The activity on Strava. */
  url: string;
}

export interface RunsFile {
  /** When the import ran; null before the first import. */
  generatedAt: string | null;
  records?: RunRecord[];
  runs: RunShape[];
}

export interface ApiError {
  error: "not_configured" | "upstream" | "bad_response" | "not_found" | "method_not_allowed";
  message: string;
}
