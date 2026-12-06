/**
 * Settings for the live activity section. No image imports here: the server
 * functions in /api import this file too. Nothing in it is secret; the GitHub
 * token lives only in the GITHUB_TOKEN environment variable.
 */

export const liveConfig = {
  github: {
    username: "alfrcezekiel",
  },
  wakatime: {
    /** Your WakaTime username, for the "Profile" link. */
    username: "alfrcezekiel",
    /**
     * WakaTime share link (wakatime.com/share/embed): format JSON, chart
     * "Coding Activity", range Last Year. Feeds the heat-map and streaks.
     */
    codingActivityUrl: "https://wakatime.com/share/@alfrcezekiel/28eb5a2e-8201-4ff9-83b8-762cd535fbc0.json",
  },
  strava: {
    /** Your Strava profile, for the "Follow on Strava" link. */
    profileUrl: "https://www.strava.com/athletes/aelfric_amor",
    /** Units for distances and pace. */
    units: "km" as "mi" | "km",
    /** Your time zone, so a 6 am run isn't dated the day before (UTC). */
    timeZone: "Asia/Manila",
    /** Meters cut from the start and end of every route before it's drawn. */
    privacyTrimMeters: 300,
  },
} as const;
