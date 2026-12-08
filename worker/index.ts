/**
 * Cloudflare Worker for the Cloudflare copy of the site (spec 002).
 *
 * Static files are served by Workers static assets before this code runs
 * (`run_worker_first: ["/api/*"]` in wrangler.jsonc), so only /api/* lands here.
 * The handlers are the same `GET()`s Vercel runs from api/, so the two
 * deployments can't drift. With `nodejs_compat`, `process.env.GITHUB_TOKEN`
 * and the `SPOTIFY_*` variables come from the Worker's secrets of those names.
 */
import { GET as github } from "../api/github.js";
import { GET as wakatime } from "../api/wakatime.js";
import { GET as musicRecent } from "../api/music/recent.js";
import { GET as musicTop } from "../api/music/top.js";
import { fail } from "../api/_lib/respond.js";

interface Route {
  handler: (request: Request) => Promise<Response>;
  /** Query parameters that change the answer, in cache-key order; all others are ignored. */
  keyParams?: readonly string[];
}

const ROUTES: Record<string, Route> = {
  "/api/github": { handler: github },
  "/api/wakatime": { handler: wakatime },
  "/api/music/recent": { handler: musicRecent },
  "/api/music/top": { handler: musicTop, keyParams: ["type", "range"] },
};

/** Edge lifetime when a 200 answer has no `s-maxage` (github/wakatime send 600, matching Vercel). */
const DEFAULT_EDGE_TTL = 600;
/** Keeps the handler's own Cache-Control for the browser while the edge copy uses edgeTtl(). */
const BROWSER_CACHE_HEADER = "x-browser-cache-control";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);

    const route = ROUTES[url.pathname];
    if (!route) return fail("not_found", "No such endpoint.", 404);
    if (request.method !== "GET" && request.method !== "HEAD") {
      const res = fail("method_not_allowed", "Only GET is allowed.", 405);
      res.headers.set("allow", "GET, HEAD");
      return res;
    }

    // One cache entry per path plus the parameters that matter (`?utm=…` can't split the cache).
    const cacheKey = new Request(cacheUrl(url, route.keyParams), { method: "GET" });
    const cache = caches.default;

    const hit = await cache.match(cacheKey);
    if (hit) return forBrowser(hit, "HIT");

    const response = await route.handler(request);
    if (response.status === 200) {
      const browserCache = response.headers.get("cache-control") ?? "no-store";
      const stored = new Response(response.clone().body, response);
      stored.headers.set(BROWSER_CACHE_HEADER, browserCache);
      stored.headers.set("cache-control", `public, max-age=${edgeTtl(browserCache)}`);
      ctx.waitUntil(cache.put(cacheKey, stored));
    }
    return forBrowser(response, "MISS");
  },
} satisfies ExportedHandler<Env>;

/** Path plus only `keyParams`, in their fixed order; the handler still validates the values. */
function cacheUrl(url: URL, keyParams: readonly string[] = []): URL {
  const key = new URL(url.pathname, url.origin);
  for (const name of keyParams) {
    const value = url.searchParams.get(name);
    if (value !== null) key.searchParams.set(name, value);
  }
  return key;
}

/** The handler's `s-maxage` in seconds (recent 60, top 3600), else DEFAULT_EDGE_TTL. */
function edgeTtl(cacheControl: string): number {
  const match = /(?:^|,)\s*s-maxage=(\d+)/i.exec(cacheControl);
  return match ? Number(match[1]) : DEFAULT_EDGE_TTL;
}

/** Restores the handler's Cache-Control and marks whether the edge cache answered. */
function forBrowser(response: Response, cacheStatus: "HIT" | "MISS"): Response {
  const out = new Response(response.body, response);
  const original = out.headers.get(BROWSER_CACHE_HEADER);
  if (original) {
    out.headers.set("cache-control", original);
    out.headers.delete(BROWSER_CACHE_HEADER);
  }
  out.headers.set("x-edge-cache", cacheStatus);
  return out;
}
