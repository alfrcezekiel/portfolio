import { liveConfig } from "@/data/live";
import type { ApiState } from "@/hooks/useApi";
import type { GitHubActivity } from "@/lib/activity-types";
import { ActivityCard, ActivityNote } from "@/components/activity/ActivityCard";
import { Heatmap } from "@/components/activity/Heatmap";
import { since } from "@/lib/time";

const plural = (n: number, word: string) => `${n.toLocaleString()} ${word}${n === 1 ? "" : "s"}`;

export function GitHubCard({ state, className }: { state: ApiState<GitHubActivity>; className?: string }) {
  const { username } = liveConfig.github;
  const profile = `https://github.com/${username}`;

  return (
    <ActivityCard
      className={className}
      title="GitHub contributions"
      source={`github.com/${username}`}
      href={profile}
      hrefLabel="Profile"
      footer={state.status === "ok" ? `last 12 months · ${since(state.data.fetchedAt)} · refreshes every 10 min` : undefined}
    >
      {state.status === "ok" ? (
        <div className="flex flex-col gap-4">
          <dl className="grid grid-cols-3 gap-3">
            {[
              ["Contributions", state.data.total],
              ["Current streak", state.data.currentStreak],
              ["Longest streak", state.data.longestStreak],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="font-mono text-xs text-muted">{label}</dt>
                <dd className="text-xl font-semibold sm:text-2xl">
                  {Number(value).toLocaleString()}
                  {label !== "Contributions" && <span className="ml-1 text-sm font-normal text-muted">d</span>}
                </dd>
              </div>
            ))}
          </dl>
          <Heatmap
            weeks={state.data.weeks}
            summary={`${plural(state.data.total, "contribution")} in the last year. Current streak ${plural(state.data.currentStreak, "day")}, longest ${plural(state.data.longestStreak, "day")}.`}
            describe={(day) => `${plural(day.count, "contribution")} on ${day.date}`}
          />
        </div>
      ) : state.status === "error" ? (
        <ActivityNote hint={state.error === "not_configured" ? "add GITHUB_TOKEN to .env.local (see .env.example)" : state.message}>
          The contribution graph is unavailable right now.
        </ActivityNote>
      ) : (
        <ActivityNote>Loading contributions…</ActivityNote>
      )}
    </ActivityCard>
  );
}
