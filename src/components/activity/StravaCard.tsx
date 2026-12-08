import { useEffect, useState } from "react";
import { liveConfig } from "@/data/live";
import type { ApiState } from "@/hooks/useApi";
import type { RunRecord, RunShape, RunsFile } from "@/lib/activity-types";
import { ActivityCard, ActivityNote } from "@/components/activity/ActivityCard";
import { since } from "@/lib/time";
import { cn } from "@/lib/utils";
import { useGridColumns } from "@/hooks/useGridColumns";

/** Route tiles show three full rows per page, whatever the column count. */
const ROWS = 3;
/** Must match the grid classes on the route list: 2 → sm 3 → md 4 columns. */
const COLUMN_STEPS = [
  [640, 3],
  [768, 4],
] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatDistance(meters: number, units: "mi" | "km"): string {
  const value = units === "mi" ? meters / 1609.344 : meters / 1000;
  return `${value.toFixed(2)} ${units}`;
}

/** "Dec 3 '26", like the reference. */
function shortDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d} '${String(y).slice(2)}`;
}

function longDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
}

function RunTile({ run, units }: { run: RunShape; units: "mi" | "km" }) {
  const body = (
    <>
      <span className="relative block">
        <svg
          viewBox="0 0 100 100"
          className="aspect-square w-full rounded-btn border border-transparent bg-bg transition-colors group-hover:border-accent"
          aria-hidden="true"
        >
          <path
            d={run.path}
            fill="none"
            stroke="var(--accent)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {run.url && (
          <span
            aria-hidden="true"
            className="absolute top-2 right-2 font-mono text-xs text-accent opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
          >
            ↗
          </span>
        )}
      </span>
      <span className="flex items-baseline justify-between gap-2 font-mono text-xs" aria-hidden="true">
        <span className="font-semibold text-fg">{formatDistance(run.distanceMeters, units)}</span>
        <span className="text-muted">{shortDate(run.date)}</span>
      </span>
      <span className="sr-only">
        {formatDistance(run.distanceMeters, units)} on {longDate(run.date)}
        {run.url ? ", opens the activity on Strava in a new tab" : ""}
      </span>
    </>
  );

  return (
    <li data-reveal="scale">
      {run.url ? (
        <a href={run.url} target="_blank" rel="noopener noreferrer" className="group flex flex-col gap-2 rounded-btn">
          {body}
        </a>
      ) : (
        <div className="flex flex-col gap-2">{body}</div>
      )}
    </li>
  );
}

/** Page numbers to show: all when few, otherwise first, last and the pages around the current one. */
function pageItems(page: number, pages: number): (number | "gap")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i);
  const keep = new Set([0, pages - 1, page - 1, page, page + 1].filter((p) => p >= 0 && p < pages));
  const sorted = [...keep].sort((a, b) => a - b);
  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? (["gap", p] as const) : [p]));
}

function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (page: number) => void }) {
  const edge = "inline-flex min-h-11 items-center gap-1 rounded-btn px-3 font-mono text-sm transition-colors";
  const atStart = page === 0;
  const atEnd = page === pages - 1;
  return (
    <nav aria-label="Route pages" className="flex items-center justify-between gap-2">
      <button
        type="button"
        onClick={() => !atStart && onPage(page - 1)}
        aria-disabled={atStart}
        className={cn(edge, atStart ? "cursor-default text-muted opacity-50" : "text-accent hover:bg-accent-tint")}
      >
        <span aria-hidden="true">←</span> Previous
      </button>
      <ol className="flex flex-wrap items-center justify-center gap-1">
        {pageItems(page, pages).map((p, i) =>
          p === "gap" ? (
            <li key={`gap-${i}`} aria-hidden="true" className="px-1 font-mono text-sm text-muted">
              …
            </li>
          ) : (
            <li key={p}>
              <button
                type="button"
                onClick={() => onPage(p)}
                aria-current={p === page ? "page" : undefined}
                aria-label={`Page ${p + 1} of ${pages}`}
                className={cn(
                  "inline-flex size-11 items-center justify-center rounded-btn font-mono text-sm transition-colors",
                  p === page ? "bg-accent text-accent-fg" : "text-fg hover:bg-accent-tint",
                )}
              >
                {p + 1}
              </button>
            </li>
          ),
        )}
      </ol>
      <button
        type="button"
        onClick={() => !atEnd && onPage(page + 1)}
        aria-disabled={atEnd}
        className={cn(edge, atEnd ? "cursor-default text-muted opacity-50" : "text-accent hover:bg-accent-tint")}
      >
        Next <span aria-hidden="true">→</span>
      </button>
    </nav>
  );
}

function RunGrid({ runs, units }: { runs: RunShape[]; units: "mi" | "km" }) {
  const columns = useGridColumns(2, COLUMN_STEPS);
  const perPage = columns * ROWS;
  const pages = Math.max(1, Math.ceil(runs.length / perPage));
  const [page, setPage] = useState(0);
  // A resize changes the page size: stay on a page that exists.
  useEffect(() => {
    if (page > pages - 1) setPage(pages - 1);
  }, [page, pages]);
  const current = Math.min(page, pages - 1);
  const shown = runs.slice(current * perPage, (current + 1) * perPage);

  return (
    <div className="flex flex-col gap-4">
      <ul
        className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4"
        aria-label={`Runs, page ${current + 1} of ${pages}`}
      >
        {shown.map((run, i) => (
          <RunTile key={`${run.date}-${current * perPage + i}`} run={run} units={units} />
        ))}
      </ul>
      <Pager page={current} pages={pages} onPage={setPage} />
      <p className="sr-only" aria-live="polite">
        Page {current + 1} of {pages}
      </p>
    </div>
  );
}

/** 24:31 or 1:52:07. */
function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const sec = String(seconds % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${m}:${sec}`;
}

/** Pace per mile or km, e.g. "8:12 /mi". */
function formatPace(seconds: number, meters: number, units: "mi" | "km"): string {
  const perUnit = Math.round(seconds / (meters / (units === "mi" ? 1609.344 : 1000)));
  return `${Math.floor(perUnit / 60)}:${String(perUnit % 60).padStart(2, "0")} /${units}`;
}

/** Personal records, each a link to that activity on Strava. */
function Records({ records, units }: { records: RunRecord[]; units: "mi" | "km" }) {
  return (
    <div>
      <h4 className="font-mono text-xs text-muted">Personal records</h4>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {records.map((r) => (
          <li key={r.key} data-reveal="scale">
            <a
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full min-h-11 flex-col gap-1 rounded-btn border border-line bg-bg p-3 transition-colors hover:border-accent"
            >
              <span className="flex items-center justify-between gap-2 font-mono text-xs text-accent">
                {r.label}
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  ↗
                </span>
              </span>
              <span className="text-lg font-semibold text-fg">
                {r.seconds ? formatTime(r.seconds) : formatDistance(r.distanceMeters, units)}
              </span>
              <span className="font-mono text-[11px] text-muted">
                {r.seconds ? `${formatPace(r.seconds, r.distanceMeters, units)} · ` : ""}
                {shortDate(r.date)}
              </span>
              <span className="sr-only">
                {r.seconds ? `, set on ${longDate(r.date)}` : `, on ${longDate(r.date)}`}. Opens the activity on Strava in a new tab.
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Running: personal records and route shapes from your Strava export
 * (public/data/runs.json, made by `npm run strava:import`).
 */
export function StravaCard({ state }: { state: ApiState<RunsFile> }) {
  const { profileUrl, units } = liveConfig.strava;
  const runs = state.status === "ok" ? state.data.runs : [];
  const records = state.status === "ok" ? (state.data.records ?? []) : [];
  const generatedAt = state.status === "ok" ? state.data.generatedAt : null;
  const total = runs.reduce((sum, r) => sum + r.distanceMeters, 0);

  return (
    <ActivityCard
      title="Running"
      source="strava.com"
      href={profileUrl || undefined}
      hrefLabel="Follow on Strava"
      footer={
        runs.length > 0 && generatedAt
          ? `from my Strava export · ${since(generatedAt)} · start and end of each route hidden`
          : undefined
      }
    >
      {state.status === "ok" && runs.length > 0 ? (
        <div className="flex flex-col gap-6">
          <dl className="grid grid-cols-3 gap-3">
            {[
              ["Runs", runs.length.toLocaleString()],
              ["Total distance", formatDistance(total, units).replace(/\.\d+/, "")],
              ["Average run", formatDistance(total / runs.length, units)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="font-mono text-xs text-muted">{label}</dt>
                <dd className="text-xl font-semibold sm:text-2xl">{value}</dd>
              </div>
            ))}
          </dl>
          {records.length > 0 && <Records records={records} units={units} />}
          <div>
            <h4 className="font-mono text-xs text-muted">Routes</h4>
            <div className="mt-3">
              <RunGrid runs={runs} units={units} />
            </div>
          </div>
        </div>
      ) : state.status === "ok" || state.status === "error" ? (
        <ActivityNote hint="download your Strava export, then run: npm run strava:import -- <folder> (see README)">
          Running records are coming soon.
        </ActivityNote>
      ) : (
        <ActivityNote>Loading runs…</ActivityNote>
      )}
    </ActivityCard>
  );
}
