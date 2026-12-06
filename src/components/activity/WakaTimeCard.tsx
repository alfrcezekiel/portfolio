import { liveConfig } from "@/data/live";
import type { ApiState } from "@/hooks/useApi";
import type { WakaTimeActivity } from "@/lib/activity-types";
import { ActivityCard, ActivityNote } from "@/components/activity/ActivityCard";
import { Heatmap } from "@/components/activity/Heatmap";
import { since } from "@/lib/time";

const plural = (n: number, word: string) => `${n.toLocaleString()} ${word}${n === 1 ? "" : "s"}`;

function hours(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return h ? `${h.toLocaleString()}h ${m}m` : `${m}m`;
}

/** "last 12 months", "last 8 weeks"… from how many days the share link covers. */
function rangeLabel(days: number): string {
  if (days >= 360) return "last 12 months";
  if (days >= 28) return `last ${Math.round(days / 7)} weeks`;
  return `last ${days} days`;
}

/** Same layout as the GitHub card: three stats, then the year heat-map. */
export function WakaTimeCard({ state }: { state: ApiState<WakaTimeActivity> }) {
  const { username } = liveConfig.wakatime;
  return (
    <ActivityCard
      title="Coding activity"
      source={username ? `wakatime.com/@${username}` : "wakatime.com"}
      href={username ? `https://wakatime.com/@${username}` : undefined}
      hrefLabel="Profile"
      footer={
        state.status === "ok"
          ? `${rangeLabel(state.data.rangeDays)} · ${since(state.data.fetchedAt)} · refreshes every 10 min`
          : undefined
      }
    >
      {state.status === "ok" ? (
        <div className="flex flex-col gap-4">
          <dl className="grid grid-cols-3 gap-3">
            <div>
              <dt className="font-mono text-xs text-muted">Coding time</dt>
              <dd className="text-xl font-semibold sm:text-2xl">{Math.round(state.data.totalSeconds / 3600).toLocaleString()}<span className="ml-1 text-sm font-normal text-muted">h</span></dd>
            </div>
            <div>
              <dt className="font-mono text-xs text-muted">Current streak</dt>
              <dd className="text-xl font-semibold sm:text-2xl">
                {state.data.currentStreak.toLocaleString()}
                <span className="ml-1 text-sm font-normal text-muted">d</span>
              </dd>
            </div>
            <div>
              <dt className="font-mono text-xs text-muted">Longest streak</dt>
              <dd className="text-xl font-semibold sm:text-2xl">
                {state.data.longestStreak.toLocaleString()}
                <span className="ml-1 text-sm font-normal text-muted">d</span>
              </dd>
            </div>
          </dl>
          <Heatmap
            weeks={state.data.weeks}
            summary={`${hours(state.data.totalSeconds)} of coding in the ${rangeLabel(state.data.rangeDays)}. Current streak ${plural(state.data.currentStreak, "day")}, longest ${plural(state.data.longestStreak, "day")}.`}
            describe={(day) => `${day.seconds ? hours(day.seconds) : "No coding"} on ${day.date}`}
          />
        </div>
      ) : state.status === "error" ? (
        <ActivityNote hint={state.error === "not_configured" ? "paste your WakaTime share link in src/data/live.ts" : state.message}>
          Coding stats are unavailable right now.
        </ActivityNote>
      ) : (
        <ActivityNote>Loading coding stats…</ActivityNote>
      )}
    </ActivityCard>
  );
}
