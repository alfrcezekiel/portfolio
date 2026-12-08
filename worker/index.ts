/**
 * Cloudflare Worker for the Cloudflare copy of the site (spec 002).
 *
 * Static files are served by Workers static assets before this code runs
 * (`run_worker_first: ["/api/*"]` in wrangler.jsonc), so only /api/* lands here.
 * The handlers are the same `GET()`s Vercel runs from api/, so the two
 * deployments can't drift. With `nodejs_compat`, `process.env.GITHUB_TOKEN`
 * comes from the Worker's secret of that name.
 */
import { GET as github } from "../api/github.js";
import { GET as wakatime } from "../api/wakatime.js";
import { fail } from "../api/_lib/respond.js";

const ROUTES: Record<string, () => Promise<Response>> = {
  "/api/github": github,
  "/api/wakatime": wakatime,
};

/** Seconds a 200 answer stays in Cloudflare's edge cache, matching Vercel's s-maxage. */
const EDGE_TTL = 600;
/** Keeps the handler's own Cache-Control for the browser while the edge copy uses EDGE_TTL. */
const BROWSER_CACHE_HEADER = "x-browser-cache-control";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(request);

    const handler = ROUTES[url.pathname];
    if (!handler) return fail("not_found", "No such endpoint.", 404);
    if (request.method !== "GET" && request.method !== "HEAD") {
      const res = fail("method_not_allowed", "Only GET is allowed.", 405);
      res.headers.set("allow", "GET, HEAD");
      return res;
    }

    // Query strings don't change the answer, so one cache entry per path.
    const cacheKey = new Request(new URL(url.pathname, url.origin), { method: "GET" });
    const cache = caches.default;

    const hit = await cache.match(cacheKey);
    if (hit) return forBrowser(hit, "HIT");

    const response = await handler();
    if (response.status === 200) {
      const stored = new Response(response.clone().body, response);
      stored.headers.set(BROWSER_CACHE_HEADER, response.headers.get("cache-control") ?? "no-store");
      stored.headers.set("cache-control", `public, max-age=${EDGE_TTL}`);
      ctx.waitUntil(cache.put(cacheKey, stored));
    }
    return forBrowser(response, "MISS");
  },
} satisfies ExportedHandler<Env>;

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
