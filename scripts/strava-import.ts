/**
 * Turns your Strava data export into route shapes for the portfolio.
 *
 *   npm run strava:import -- <path to the unzipped export folder>
 *
 * Reads activities.csv and the GPS files it lists, keeps runs only, trims the
 * start and end of each route (liveConfig.strava.privacyTrimMeters), and writes
 * public/data/runs.json: date, distance and an SVG shape per run, plus personal
 * records (fastest 1K … marathon and the longest run) that link to Strava.
 * No coordinates, names or timestamps are written; each run links to its Strava activity.
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import path from "node:path";
import FitParser from "fit-file-parser";
import { liveConfig } from "../src/data/live.js";
import type { RunRecord, RunShape, RunsFile } from "../src/lib/activity-types.js";
import {
  EFFORTS,
  bestEffort,
  csvDistanceMeters,
  isRun,
  localDate,
  parseCsv,
  parseGpx,
  parseTcx,
  toShapePath,
  trackLength,
  trimEnds,
  type TrackPoint,
} from "./lib/routes.js";

const OUT = path.resolve(import.meta.dirname, "../public/data/runs.json");

async function readTrack(file: string): Promise<TrackPoint[]> {
  let buf = readFileSync(file);
  let name = file.toLowerCase();
  if (name.endsWith(".gz")) {
    buf = Buffer.from(gunzipSync(buf));
    name = name.slice(0, -3);
  }
  if (name.endsWith(".gpx")) return parseGpx(buf.toString("utf8"));
  if (name.endsWith(".tcx")) return parseTcx(buf.toString("utf8").trimStart());
  if (name.endsWith(".fit")) {
    const fit = await new FitParser({ force: true, mode: "list" }).parseAsync(buf);
    const records = (fit.records ?? []) as { position_lat?: number; position_long?: number; timestamp?: Date | string | number }[];
    return records
      .filter((r) => Number.isFinite(r.position_lat) && Number.isFinite(r.position_long))
      .map((r): TrackPoint => {
        const t = r.timestamp === undefined ? NaN : new Date(r.timestamp).getTime();
        return [r.position_lat!, r.position_long!, Number.isFinite(t) ? t : undefined];
      });
  }
  return [];
}

async function main() {
  const dir = process.argv[2];
  if (!dir) {
    console.error("Usage: npm run strava:import -- <path to the unzipped Strava export folder>");
    process.exit(1);
  }
  const csvPath = path.join(dir, "activities.csv");
  if (!existsSync(csvPath)) {
    console.error(`No activities.csv in ${dir}. Unzip the export first and point at that folder.`);
    process.exit(1);
  }

  const { timeZone, privacyTrimMeters } = liveConfig.strava;
  const [header, ...rows] = parseCsv(readFileSync(csvPath, "utf8"));
  const col = (name: string) => header.findIndex((h) => h.trim() === name);
  const [cId, cDate, cType, cFile] = [col("Activity ID"), col("Activity Date"), col("Activity Type"), col("Filename")];
  if ([cId, cDate, cType, cFile].includes(-1)) {
    console.error("activities.csv is missing Activity ID, Activity Date, Activity Type or Filename columns.");
    process.exit(1);
  }

  const runs: RunShape[] = [];
  const best = new Map<string, RunRecord>();
  const activityUrl = (id: string) => `https://www.strava.com/activities/${encodeURIComponent(id.trim())}`;
  const skipped = { notRun: 0, noFile: 0, noGps: 0, tooShort: 0, badDate: 0 };
  for (const row of rows) {
    if (!isRun(row[cType] ?? "")) {
      skipped.notRun++;
      continue;
    }
    const file = (row[cFile] ?? "").trim();
    if (!file || !existsSync(path.join(dir, file))) {
      skipped.noFile++;
      continue;
    }
    const date = localDate(row[cDate] ?? "", timeZone);
    if (!date) {
      skipped.badDate++;
      continue;
    }
    const track = await readTrack(path.join(dir, file));
    if (track.length < 10) {
      skipped.noGps++;
      continue;
    }
    const trimmed = trimEnds(track, privacyTrimMeters);
    if (trimmed.length < 10) {
      skipped.tooShort++;
      continue;
    }
    const distanceMeters = Math.round(csvDistanceMeters(header, row) ?? trackLength(track));
    const url = activityUrl(row[cId] ?? "");
    runs.push({ date, distanceMeters, path: toShapePath(trimmed), url });

    // Personal records: fastest effort per distance (from the untrimmed, timed track), and the longest run.
    for (const effort of EFFORTS) {
      const seconds = bestEffort(track, effort.meters);
      const current = best.get(effort.key);
      if (seconds !== null && (!current || seconds < (current.seconds ?? Infinity))) {
        best.set(effort.key, { key: effort.key, label: effort.label, distanceMeters: Math.round(effort.meters), seconds, date, url });
      }
    }
    const longest = best.get("longest");
    if (!longest || distanceMeters > longest.distanceMeters) {
      best.set("longest", { key: "longest", label: "Longest run", distanceMeters, date, url });
    }
  }

  runs.sort((a, b) => b.date.localeCompare(a.date));
  const order = [...EFFORTS.map((e) => e.key), "longest"];
  const records = order.map((key) => best.get(key)).filter((r): r is RunRecord => !!r);
  const out: RunsFile = { generatedAt: new Date().toISOString(), records, runs };
  mkdirSync(path.dirname(OUT), { recursive: true });
  writeFileSync(OUT, JSON.stringify(out) + "\n");

  const kb = Math.round(JSON.stringify(out).length / 1024);
  console.log(`Wrote ${runs.length} runs and ${records.length} personal records to public/data/runs.json (${kb} KB).`);
  const clock = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const ss = String(sec % 60).padStart(2, "0");
    return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
  };
  for (const r of records) {
    const value = r.seconds ? clock(r.seconds) : `${(r.distanceMeters / 1000).toFixed(2)} km`;
    console.log(`  ${r.label.padEnd(14)} ${value.padEnd(9)} ${r.date}`);
  }
  console.log(
    `Skipped: ${skipped.notRun} other sports, ${skipped.noFile} without a GPS file, ${skipped.noGps} without GPS points, ` +
      `${skipped.tooShort} shorter than ${privacyTrimMeters * 2} m after trimming, ${skipped.badDate} with an unreadable date.`,
  );
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
