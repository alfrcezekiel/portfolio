/**
 * Pure helpers for scripts/strava-import.ts: read Strava's export, keep runs,
 * trim the ends and turn each GPS track into a small SVG shape.
 * No coordinates leave this module; only shapes in a 0–100 box.
 */

/** A GPS point, with its time in ms since 1970 when the file has one. */
export type TrackPoint = [lat: number, lon: number, time?: number];
export type LatLon = TrackPoint;

/** RFC 4180-ish CSV: quoted fields may hold commas, quotes ("") and newlines. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += c;
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((f) => f.trim() !== ""));
}

const num = (s: string | undefined) => (s === undefined || s.trim() === "" ? NaN : Number(s.replace(/,/g, "")));

const time = (s: string | undefined) => {
  const t = s ? Date.parse(s.trim()) : NaN;
  return Number.isFinite(t) ? t : undefined;
};

/** Track points from a GPX file (<trkpt lat lon>, any attribute order, optional <time>). */
export function parseGpx(xml: string): TrackPoint[] {
  const points: TrackPoint[] = [];
  for (const m of xml.matchAll(/<trkpt\b([^>]*?)(?:\/>|>([\s\S]*?)<\/trkpt>)/g)) {
    const lat = num(m[1].match(/\blat\s*=\s*["']([^"']+)["']/)?.[1]);
    const lon = num(m[1].match(/\blon\s*=\s*["']([^"']+)["']/)?.[1]);
    const t = time(m[2]?.match(/<time>([^<]+)<\/time>/)?.[1]);
    if (Number.isFinite(lat) && Number.isFinite(lon)) points.push([lat, lon, t]);
  }
  return points;
}

/** Track points from a TCX file (<Trackpoint> with <Time> and <Position>). */
export function parseTcx(xml: string): TrackPoint[] {
  const points: TrackPoint[] = [];
  for (const m of xml.matchAll(/<Trackpoint>([\s\S]*?)<\/Trackpoint>/g)) {
    const lat = num(m[1].match(/<LatitudeDegrees>([^<]+)<\/LatitudeDegrees>/)?.[1]);
    const lon = num(m[1].match(/<LongitudeDegrees>([^<]+)<\/LongitudeDegrees>/)?.[1]);
    const t = time(m[1].match(/<Time>([^<]+)<\/Time>/)?.[1]);
    if (Number.isFinite(lat) && Number.isFinite(lon)) points.push([lat, lon, t]);
  }
  return points;
}

/** Meters between two points (haversine). */
export function distance([lat1, lon1]: LatLon, [lat2, lon2]: LatLon): number {
  const r = 6_371_000;
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * r * Math.asin(Math.sqrt(a));
}

export function trackLength(points: LatLon[]): number {
  let total = 0;
  for (let i = 1; i < points.length; i++) total += distance(points[i - 1], points[i]);
  return total;
}

/**
 * Drops every point within `meters` of the start and of the end, measured
 * along the track, so the shape doesn't point at where a run begins or ends.
 */
export function trimEnds(points: LatLon[], meters: number): LatLon[] {
  if (meters <= 0) return points;
  const along: number[] = [0];
  for (let i = 1; i < points.length; i++) along.push(along[i - 1] + distance(points[i - 1], points[i]));
  const total = along[along.length - 1] ?? 0;
  return points.filter((_, i) => along[i] >= meters && along[i] <= total - meters);
}

/** Ramer–Douglas–Peucker on 2D points. */
export function simplify(points: [number, number][], tolerance: number): [number, number][] {
  if (points.length <= 2) return points;
  const [ax, ay] = points[0];
  const [bx, by] = points[points.length - 1];
  const len = Math.hypot(bx - ax, by - ay) || 1;
  let worst = 0;
  let index = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i];
    const d = Math.abs((by - ay) * px - (bx - ax) * py + bx * ay - by * ax) / len;
    if (d > worst) {
      worst = d;
      index = i;
    }
  }
  if (worst <= tolerance) return [points[0], points[points.length - 1]];
  return [...simplify(points.slice(0, index + 1), tolerance).slice(0, -1), ...simplify(points.slice(index), tolerance)];
}

/**
 * Flattens a track around its own center, scales it to fit a 0–100 box with
 * padding (keeping its proportions) and returns an SVG path. Only the shape
 * survives: no latitude, longitude, scale or orientation to a map grid.
 */
export function toShapePath(points: LatLon[], { padding = 6, tolerance = 0.5 } = {}): string {
  const lat0 = points.reduce((s, p) => s + p[0], 0) / points.length;
  const lon0 = points.reduce((s, p) => s + p[1], 0) / points.length;
  const k = Math.cos((lat0 * Math.PI) / 180);
  const flat = points.map(([lat, lon]): [number, number] => [(lon - lon0) * k, -(lat - lat0)]);

  const xs = flat.map((p) => p[0]);
  const ys = flat.map((p) => p[1]);
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const span = Math.max(maxX - minX, maxY - minY) || 1;
  const scale = (100 - 2 * padding) / span;
  const offX = (100 - (maxX - minX) * scale) / 2;
  const offY = (100 - (maxY - minY) * scale) / 2;
  const boxed = flat.map(([x, y]): [number, number] => [offX + (x - minX) * scale, offY + (y - minY) * scale]);

  const kept = simplify(boxed, tolerance);
  const r = (n: number) => Math.round(n * 10) / 10;
  return kept.map(([x, y], i) => `${i ? "L" : "M"}${r(x)} ${r(y)}`).join("");
}

/** "2026-12-03" in the runner's time zone, from Strava's UTC "Dec 3, 2026, 10:12:34 PM". */
export function localDate(stravaDate: string, timeZone: string): string | null {
  const t = Date.parse(`${stravaDate.trim()} UTC`);
  if (!Number.isFinite(t)) return null;
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(t);
  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export const isRun = (type: string) => /\brun\b/i.test(type) && !/virtual/i.test(type);

/** Distance in meters from activities.csv: the later "Distance" column is meters, the first may be km or mi. */
export function csvDistanceMeters(header: string[], row: string[]): number | null {
  const indexes = header.map((h, i) => (h.trim() === "Distance" ? i : -1)).filter((i) => i >= 0);
  for (const i of [...indexes].reverse()) {
    const v = num(row[i]);
    if (Number.isFinite(v) && v > 50) return v; // meters
  }
  return null;
}

/** Distances Strava calls best efforts, in meters. */
export const EFFORTS = [
  { key: "1k", label: "1K", meters: 1000 },
  { key: "1mi", label: "1 mile", meters: 1609.344 },
  { key: "5k", label: "5K", meters: 5000 },
  { key: "10k", label: "10K", meters: 10000 },
  { key: "half", label: "Half marathon", meters: 21097.5 },
  { key: "marathon", label: "Marathon", meters: 42195 },
] as const;

/** Faster than this is a GPS glitch, not a run (the 1000 m world record is 2:12). */
const FASTEST_PLAUSIBLE_SECONDS_PER_KM = 150;

/**
 * Fastest time (seconds) over `meters` anywhere in one timed track: the
 * shortest elapsed time between two points at least `meters` apart along the
 * route, interpolating the start. Null if the track is too short or untimed.
 */
export function bestEffort(points: TrackPoint[], meters: number): number | null {
  const timed = points.filter((p): p is [number, number, number] => typeof p[2] === "number");
  if (timed.length < 2 || timed.length < points.length * 0.9) return null;
  const along: number[] = [0];
  for (let i = 1; i < timed.length; i++) along.push(along[i - 1] + distance(timed[i - 1], timed[i]));
  if (along[along.length - 1] < meters) return null;

  let best = Infinity;
  let i = 0;
  for (let j = 1; j < timed.length; j++) {
    // Move the start forward while the segment would still cover `meters`.
    while (i + 1 < j && along[j] - along[i + 1] >= meters) i++;
    if (along[j] - along[i] < meters) continue;
    // Interpolate the moment the runner was exactly `meters` before point j.
    const target = along[j] - meters;
    const span = along[i + 1] - along[i] || 1;
    const f = Math.min(1, Math.max(0, (target - along[i]) / span));
    const start = timed[i][2] + f * (timed[i + 1][2] - timed[i][2]);
    const seconds = (timed[j][2] - start) / 1000;
    if (seconds > 0 && seconds / (meters / 1000) >= FASTEST_PLAUSIBLE_SECONDS_PER_KM) best = Math.min(best, seconds);
  }
  return Number.isFinite(best) ? Math.round(best) : null;
}
