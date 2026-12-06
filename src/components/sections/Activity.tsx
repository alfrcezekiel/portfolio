import { useRef } from "react";
import { useApi } from "@/hooks/useApi";
import { useInView } from "@/hooks/useInView";
import type { GitHubActivity, RunsFile, WakaTimeActivity } from "@/lib/activity-types";
import { Section } from "@/components/Section";
import { GitHubCard } from "@/components/activity/GitHubCard";
import { WakaTimeCard } from "@/components/activity/WakaTimeCard";
import { StravaCard } from "@/components/activity/StravaCard";

/**
 * How often open pages refetch GitHub and WakaTime. The server caches for 10
 * minutes, so new data shows up within about 15 minutes at most.
 */
const REFRESH_MS = 5 * 60_000;

/** 07 · live GitHub, WakaTime and Strava activity, one row each, fetched once the section is near. */
export function Activity() {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, 0);
  const github = useApi<GitHubActivity>("/api/github", near, { refreshMs: REFRESH_MS });
  const wakatime = useApi<WakaTimeActivity>("/api/wakatime", near, { refreshMs: REFRESH_MS });
  // A static file written by `npm run strava:import`.
  const runs = useApi<RunsFile>("/data/runs.json", near);

  return (
    <Section id="activity">
      <div ref={ref} className="flex flex-col gap-4">
        <GitHubCard state={github} />
        <WakaTimeCard state={wakatime} />
        <StravaCard state={runs} />
      </div>
    </Section>
  );
}
