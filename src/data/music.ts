/**
 * Spotify listening in the Music Taste section (spec 004): ranges, the section's text and the API URLs.
 * Nothing here is secret; the Spotify credentials live only in server-side environment variables.
 */

/** The range switch's values. */
export type MusicRange = "4w" | "6m" | "all";
/** What Spotify's `time_range` (and /api/music/top) expects. */
export type SpotifyTimeRange = "short_term" | "medium_term" | "long_term";
export type TopType = "tracks" | "artists";

export const musicRanges: Record<MusicRange, { timeRange: SpotifyTimeRange; label: string }> = {
  "4w": { timeRange: "short_term", label: "last 4 weeks" },
  "6m": { timeRange: "medium_term", label: "last 6 months" },
  all: { timeRange: "long_term", label: "all time" },
};

export const defaultMusicRange: MusicRange = "4w";

/** The owner's Spotify profile, for "LISTEN ON SPOTIFY". */
export const spotifyProfileUrl = "https://open.spotify.com/user/31y6ofxy3l2szbgzoiu6ulkndham";

/** Section 08 · Music Taste: every piece of text the section and its Spotify cards show. */
export const musicCopy = {
  loading: "fetching from Spotify…",
  offline: "music service offline — try again later",
  empty: "Nothing here yet.",
  /** Spotify's attribution link text; keep it uppercase (spec 004). */
  listen: "LISTEN ON SPOTIFY",
  showAll: (count: number) => `Show all ${count}`,
  showFewer: "Show fewer",
  privacy:
    "This shows my own Spotify listening data, fetched live from Spotify. " +
    "Nothing is stored: the host's CDN keeps a copy for at most an hour, then drops it. " +
    "Nothing about you is sent to Spotify.",
  rangeGroupLabel: "Time range for top tracks and artists",
  titles: {
    recent: "Recently played",
    top: (type: TopType, range: MusicRange) =>
      `${type === "tracks" ? "Top tracks" : "Top artists"} · ${musicRanges[range].label}`,
  },
} as const;

/** Buttons of the range switch, in order. */
export const musicRangeOptions: { range: MusicRange; label: string }[] = [
  { range: "4w", label: "4 weeks" },
  { range: "6m", label: "6 months" },
  { range: "all", label: "All time" },
];

/** Rows a card shows before "Show all". */
export const musicPreviewCount = 5;

/** The /api URL for a list. */
export function musicEndpoint(list: { kind: "recent" } | { kind: "top"; type: TopType; range: MusicRange }): string {
  if (list.kind === "recent") return "/api/music/recent";
  return `/api/music/top?type=${list.type}&range=${musicRanges[list.range].timeRange}`;
}
