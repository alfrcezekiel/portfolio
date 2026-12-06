/**
 * GET /api/wakatime: a year of daily coding time with streaks, for a card that
 * mirrors the GitHub one. Read from WakaTime's public share link ("Coding
 * Activity", JSON, Last Year). No API key involved.
 */
import { liveConfig } from "../src/data/live.js";
import type { WakaTimeActivity } from "../src/lib/activity-types.js";
import { streaks, toWeeks } from "./_lib/heat.js";
import { fail, json } from "./_lib/respond.js";

/**
 * WakaTime's share JSON comes in two shapes: the year format
 * `{ days: [{ date, total }] }` and the older
 * `{ data: [{ range: { date }, grand_total: { total_seconds } }] }`.
 */
interface CodingShare {
  days?: { date?: string; total?: number }[];
  data?: { grand_total?: { total_seconds?: number }; range?: { date?: string; start?: string } }[];
}

/** Turns the share payload into the site's shape. */
export function toActivity(username: string, coding: CodingShare, now = new Date()): WakaTimeActivity {
  const raw = coding.days
    ? coding.days.map((d) => ({ date: d.date ?? "", seconds: d.total ?? 0 }))
    : (coding.data ?? []).map((d) => ({
        date: d.range?.date ?? d.range?.start ?? "",
        seconds: d.grand_total?.total_seconds ?? 0,
      }));
  const values = raw
    .map((d) => ({ date: d.date.slice(0, 10), value: Math.max(0, Math.round(d.seconds)) }))
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d.date));

  const weeks = toWeeks(values).map((week) => week.map(({ date, value, level }) => ({ date, seconds: value, level })));
  const days = weeks.flat();
  // The link's last day is "today" in your WakaTime time zone.
  const today = days[days.length - 1]?.date ?? now.toISOString().slice(0, 10);
  const { current, longest } = streaks(
    days.map((d) => ({ date: d.date, active: d.seconds > 0 })),
    today,
  );
  return {
    username,
    weeks,
    rangeDays: days.length,
    totalSeconds: days.reduce((sum, d) => sum + d.seconds, 0),
    currentStreak: current,
    longestStreak: longest,
    fetchedAt: now.toISOString(),
  };
}

export async function GET(): Promise<Response> {
  const { username, codingActivityUrl } = liveConfig.wakatime;
  if (!codingActivityUrl) return fail("not_configured", "The WakaTime share link is not set in src/data/live.ts.", 503);
  try {
    const res = await fetch(codingActivityUrl, { headers: { accept: "application/json" } });
    if (!res.ok) return fail("upstream", `WakaTime answered ${res.status}.`, 502);
    return json(toActivity(username, (await res.json()) as CodingShare));
  } catch {
    return fail("upstream", "Could not reach WakaTime.", 502);
  }
}
