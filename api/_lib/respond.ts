import type { ApiError } from "../../src/lib/activity-types.js";

/**
 * Cached at Vercel's edge for 10 minutes (a stale copy is served for up to an
 * hour while it refreshes). Browsers don't cache it, so auto-refresh sees new data.
 */
const CACHE = "public, max-age=0, s-maxage=600, stale-while-revalidate=3600";

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": status === 200 ? CACHE : "no-store",
    },
  });
}

export function fail(error: ApiError["error"], message: string, status: number): Response {
  return json({ error, message } satisfies ApiError, status);
}
