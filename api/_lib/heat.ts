import type { HeatDay } from "../../src/lib/activity-types.js";

const DAY = 86_400_000;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

/**
 * Fills every date from the first to the last value (missing ones are 0) and
 * groups them into Sunday-first weeks. Levels 1–4 split the active days into
 * quartiles, as GitHub's calendar does; 0 means none.
 */
export function toWeeks<T extends { date: string; value: number }>(
  values: T[],
): (HeatDay & { date: string; value: number })[][] {
  if (values.length === 0) return [];
  const byDate = new Map(values.map((v) => [v.date, v.value]));
  const sorted = [...byDate.keys()].sort();
  const first = Date.parse(`${sorted[0]}T00:00:00Z`);
  const last = Date.parse(`${sorted[sorted.length - 1]}T00:00:00Z`);

  const active = [...byDate.values()].filter((v) => v > 0).sort((a, b) => a - b);
  const q = (p: number) => active[Math.min(active.length - 1, Math.floor(p * active.length))] ?? 0;
  const [q1, q2, q3] = [q(0.25), q(0.5), q(0.75)];
  const level = (v: number): HeatDay["level"] => (v <= 0 ? 0 : v <= q1 ? 1 : v <= q2 ? 2 : v <= q3 ? 3 : 4);

  const weeks: (HeatDay & { date: string; value: number })[][] = [];
  let week: (HeatDay & { date: string; value: number })[] = [];
  for (let t = first; t <= last; t += DAY) {
    const date = iso(t);
    const value = byDate.get(date) ?? 0;
    week.push({ date, value, level: level(value) });
    if (new Date(t).getUTCDay() === 6) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length) weeks.push(week);
  return weeks;
}

/**
 * Streaks of consecutive active days, oldest first in `days`. The current
 * streak counts back from `today`; an empty today doesn't break it yet, and
 * days after `today` are ignored.
 */
export function streaks(days: { date: string; active: boolean }[], today: string): { current: number; longest: number } {
  let longest = 0;
  let run = 0;
  for (const d of days) {
    if (d.date > today) break;
    run = d.active ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].date > today) continue;
    if (days[i].active) current++;
    else if (days[i].date === today) continue;
    else break;
  }
  return { current, longest };
}
