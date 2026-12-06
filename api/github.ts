/**
 * GET /api/github: the contribution calendar for the configured user.
 * Needs GITHUB_TOKEN (a read-only token) in the environment; the token never
 * reaches the browser.
 */
import { liveConfig } from "../src/data/live.js";
import type { ContributionDay, GitHubActivity } from "../src/lib/activity-types.js";
import { streaks } from "./_lib/heat.js";
import { fail, json } from "./_lib/respond.js";

const QUERY = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount contributionLevel } }
      }
    }
  }
}`;

const LEVELS: Record<string, ContributionDay["level"]> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

interface GraphQLResponse {
  data?: {
    user?: {
      contributionsCollection?: {
        contributionCalendar?: {
          totalContributions: number;
          weeks: { contributionDays: { date: string; contributionCount: number; contributionLevel: string }[] }[];
        };
      };
    } | null;
  };
  errors?: { message: string }[];
}

/** Turns GitHub's calendar into the site's shape and works out the streaks. */
export function toActivity(username: string, raw: GraphQLResponse, now = new Date()): GitHubActivity | null {
  const calendar = raw.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) return null;

  const weeks = calendar.weeks.map((w) =>
    w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, level: LEVELS[d.contributionLevel] ?? 0 })),
  );
  const days = weeks.flat();

  const { current, longest } = streaks(
    days.map((d) => ({ date: d.date, active: d.count > 0 })),
    now.toISOString().slice(0, 10),
  );

  return {
    username,
    total: calendar.totalContributions,
    currentStreak: current,
    longestStreak: longest,
    weeks,
    fetchedAt: now.toISOString(),
  };
}

export async function GET(): Promise<Response> {
  const token = process.env.GITHUB_TOKEN;
  const username = liveConfig.github.username;
  if (!token) return fail("not_configured", "GITHUB_TOKEN is not set.", 503);

  let raw: GraphQLResponse;
  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
        "user-agent": "portfolio-activity",
      },
      body: JSON.stringify({ query: QUERY, variables: { login: username } }),
    });
    if (!res.ok) return fail("upstream", `GitHub answered ${res.status}.`, 502);
    raw = (await res.json()) as GraphQLResponse;
  } catch {
    return fail("upstream", "Could not reach GitHub.", 502);
  }

  if (raw.errors?.length) return fail("upstream", raw.errors[0].message, 502);
  const activity = toActivity(username, raw);
  return activity ? json(activity) : fail("bad_response", "No contribution calendar in GitHub's answer.", 502);
}
