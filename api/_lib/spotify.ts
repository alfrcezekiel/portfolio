/**
 * Shared Spotify logic for /api/music/* (spec 004), run unchanged by Vercel and the Cloudflare Worker.
 *
 * Web-standard APIs only (fetch, Request, Response, URLSearchParams, AbortSignal.timeout, btoa):
 * no `node:` imports. The access token lives in module memory only; no Spotify data is stored.
 *
 * Safety: a response or log line never contains a token, the Basic header or an upstream body. Of the
 * token endpoint's JSON only the short `error` code is read, to tell a revoked refresh token from bad
 * client credentials.
 */
import type { MusicError, MusicItem, MusicList } from "../../src/lib/music-types.js";
import { readEnv, type EnvBindings } from "./env.js";

const TOKEN_URL = "https://accounts.spotify.com/api/token";
const API_URL = "https://api.spotify.com/v1";
const TIMEOUT_MS = 5000;
/** Refresh this long before Spotify's `expires_in` runs out. */
const EARLY_REFRESH_S = 60;

type Stage = "token" | "api";

/** A failure the browser sees as `{ error: "music_unavailable" }`; `reason` goes to the server log only. */
export class MusicFailure extends Error {
  readonly status: 502 | 503 | 504;
  readonly reason: string;
  readonly retryAfter?: string;

  constructor(status: 502 | 503 | 504, reason: string, retryAfter?: string) {
    super(reason);
    this.name = "MusicFailure";
    this.status = status;
    this.reason = reason;
    this.retryAfter = retryAfter;
  }
}

// ---- credentials and access token ----------------------------------------------------------------

const VARS = ["SPOTIFY_CLIENT_ID", "SPOTIFY_CLIENT_SECRET", "SPOTIFY_REFRESH_TOKEN"] as const;

function credentials(bindings?: EnvBindings): Record<(typeof VARS)[number], string> {
  const out = {} as Record<(typeof VARS)[number], string>;
  for (const name of VARS) {
    const value = readEnv(name, bindings);
    if (!value) throw new MusicFailure(503, `not configured: ${name} missing`);
    out[name] = value;
  }
  return out;
}

let cached: { token: string; expiresAt: number } | null = null;
let inFlight: Promise<string> | null = null;

/** A valid access token: the cached one, or one fresh exchange shared by concurrent callers. */
export function getAccessToken(bindings?: EnvBindings): Promise<string> {
  if (cached && cached.expiresAt > Date.now()) return Promise.resolve(cached.token);
  inFlight ??= exchangeRefreshToken(bindings).finally(() => {
    inFlight = null;
  });
  return inFlight;
}

async function exchangeRefreshToken(bindings?: EnvBindings): Promise<string> {
  const env = credentials(bindings);
  const res = await upstream("token", TOKEN_URL, {
    method: "POST",
    headers: {
      authorization: `Basic ${btoa(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`)}`,
      "content-type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: env.SPOTIFY_REFRESH_TOKEN }),
  });
  if (!res.ok) throw await tokenFailure(res);

  const body = (await readJson(res, "token")) as { access_token?: unknown; expires_in?: unknown };
  if (typeof body.access_token !== "string" || typeof body.expires_in !== "number") {
    throw new MusicFailure(502, "bad response shape (token)");
  }
  cached = {
    token: body.access_token,
    expiresAt: Date.now() + Math.max(0, body.expires_in - EARLY_REFRESH_S) * 1000,
  };
  return body.access_token;
}

// ---- Web API calls -------------------------------------------------------------------------------

/**
 * GET `https://api.spotify.com/v1${path}` as the owner. A 401 drops the cached token, refreshes once
 * and retries once. Resolves with the parsed JSON, or throws a MusicFailure.
 */
export async function spotifyGet(path: string, bindings?: EnvBindings): Promise<unknown> {
  let token = await getAccessToken(bindings);
  let res = await apiFetch(path, token);
  if (res.status === 401) {
    discard(res);
    if (cached?.token === token) cached = null;
    token = await getAccessToken(bindings);
    res = await apiFetch(path, token);
  }
  if (!res.ok) throw apiFailure(res);
  return readJson(res, "api");
}

function apiFetch(path: string, token: string): Promise<Response> {
  return upstream("api", `${API_URL}${path}`, { headers: { authorization: `Bearer ${token}` } });
}

// ---- failures ------------------------------------------------------------------------------------

/** fetch with the 5 s timeout; network errors and timeouts become MusicFailures. */
async function upstream(stage: Stage, url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (err) {
    if (err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError")) {
      throw new MusicFailure(504, `timeout after ${TIMEOUT_MS}ms (${stage})`);
    }
    throw new MusicFailure(502, `fetch failed (${stage})`);
  }
}

async function readJson(res: Response, stage: Stage): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    throw new MusicFailure(502, `bad response shape (${stage})`);
  }
}

/** Frees an unread body (Workers warn about, and may hold, unconsumed bodies). */
function discard(res: Response): void {
  void res.body?.cancel().catch(() => undefined);
}

function rateLimited(stage: Stage, res: Response): MusicFailure {
  const header = res.headers.get("retry-after") ?? "";
  const retryAfter = /^\d{1,5}$/.test(header) ? header : undefined;
  return new MusicFailure(503, `${stage} 429: rate limited, retry-after ${retryAfter ?? "?"}s`, retryAfter);
}

async function tokenFailure(res: Response): Promise<MusicFailure> {
  if (res.status === 429) {
    discard(res);
    return rateLimited("token", res);
  }
  if (res.status >= 500) {
    discard(res);
    return new MusicFailure(502, `token ${res.status}: Spotify server error`);
  }
  let code: string | undefined;
  try {
    const body = (await res.json()) as { error?: unknown };
    // Only a short OAuth error code is ever logged, never free text from the body.
    if (typeof body.error === "string" && /^[a-z_]{1,40}$/.test(body.error)) code = body.error;
  } catch {
    // No JSON: the status alone goes to the log.
  }
  if (code === "invalid_grant") {
    return new MusicFailure(503, `token ${res.status} invalid_grant: refresh token expired or revoked, re-authorise`);
  }
  if (code === "invalid_client") {
    return new MusicFailure(503, `token ${res.status} invalid_client: client id/secret wrong or app deleted`);
  }
  return new MusicFailure(503, `token ${res.status}${code ? ` ${code}` : ""}: token exchange refused`);
}

function apiFailure(res: Response): MusicFailure {
  discard(res);
  if (res.status === 429) return rateLimited("api", res);
  if (res.status === 401) return new MusicFailure(503, "api 401 after refresh: token rejected, re-authorise");
  if (res.status === 403) {
    return new MusicFailure(503, "api 403: possible Premium lapse (Development Mode) or user removed from app allowlist");
  }
  if (res.status >= 500) return new MusicFailure(502, `api ${res.status}: Spotify server error`);
  return new MusicFailure(502, `api ${res.status}: unexpected answer`);
}

/**
 * Logs one `[music] …` line and returns the clean error the browser sees. Anything that isn't a
 * MusicFailure is logged by its name only, so no message text can leak.
 */
export function musicError(err: unknown): Response {
  const failure =
    err instanceof MusicFailure
      ? err
      : new MusicFailure(502, `unexpected ${err instanceof Error ? err.name : typeof err}`);
  console.warn(`[music] ${failure.reason}`);

  const headers = new Headers({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  if (failure.retryAfter) headers.set("retry-after", failure.retryAfter);
  const body: MusicError = { error: "music_unavailable" };
  return new Response(JSON.stringify(body), { status: failure.status, headers });
}

// ---- endpoints -----------------------------------------------------------------------------------

const MAX_ITEMS = 15;
const TOP_TYPES = ["tracks", "artists"] as const;
const TOP_RANGES = ["short_term", "medium_term", "long_term"] as const;

/** CDN cache for 200s: browsers always revalidate, the edge keeps a copy for `s-maxage`. */
const CACHE_RECENT = "public, max-age=0, s-maxage=60, stale-while-revalidate=60";
const CACHE_TOP = "public, max-age=0, s-maxage=3600, stale-while-revalidate=3600";

/** GET /api/music/recent: the owner's last 15 played tracks (`MAX_ITEMS`), newest first. */
export async function musicRecent(bindings?: EnvBindings): Promise<Response> {
  try {
    const raw = await spotifyGet(`/me/player/recently-played?limit=${MAX_ITEMS}`, bindings);
    const items = listOf(raw).flatMap((entry) => {
      const play = asRecord(entry);
      const track = toTrack(play?.track);
      const playedAt = typeof play?.played_at === "string" ? play.played_at : undefined;
      return track ? [{ ...track, playedAt }] : [];
    });
    return ok(items, CACHE_RECENT);
  } catch (err) {
    return musicError(err);
  }
}

/** GET /api/music/top?type=tracks|artists&range=short_term|medium_term|long_term */
export async function musicTop(url: URL, bindings?: EnvBindings): Promise<Response> {
  const type = oneOf(url.searchParams.get("type"), TOP_TYPES);
  const range = oneOf(url.searchParams.get("range"), TOP_RANGES);
  if (!type || !range) return badRequest();
  try {
    const raw = await spotifyGet(`/me/top/${type}?time_range=${range}&limit=${MAX_ITEMS}`, bindings);
    const toItem = type === "tracks" ? toTrack : toArtist;
    return ok(listOf(raw).flatMap((entry) => toItem(entry) ?? []), CACHE_TOP);
  } catch (err) {
    return musicError(err);
  }
}

function ok(items: MusicItem[], cacheControl: string): Response {
  const body: MusicList = { items: items.slice(0, MAX_ITEMS) };
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": cacheControl },
  });
}

function badRequest(): Response {
  const body: MusicError = { error: "bad_request" };
  return new Response(JSON.stringify(body), {
    status: 400,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function oneOf<T extends string>(value: string | null, allowed: readonly T[]): T | undefined {
  return allowed.find((a) => a === value);
}

// ---- normalising (only the fields the card shows; never `popularity` or `followers`) -------------

type Json = Record<string, unknown>;

function asRecord(value: unknown): Json | undefined {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Json) : undefined;
}

function listOf(raw: unknown): unknown[] {
  const items = asRecord(raw)?.items;
  if (!Array.isArray(items)) throw new MusicFailure(502, "bad response shape (api)");
  return items;
}

function str(value: unknown): string | undefined {
  return typeof value === "string" && value !== "" ? value : undefined;
}

/** The item's open.spotify.com link; items without an https one are dropped. */
function spotifyUrl(obj: Json): string | undefined {
  const url = str(asRecord(obj.external_urls)?.spotify);
  return url?.startsWith("https://") ? url : undefined;
}

/** The smallest image at least 64 px wide (else the largest there is); none → undefined. */
function pickImage(images: unknown): string | undefined {
  if (!Array.isArray(images)) return undefined;
  const list = images
    .map(asRecord)
    .map((img) => ({ url: str(img?.url), width: typeof img?.width === "number" ? img.width : 0 }))
    .filter((img): img is { url: string; width: number } => !!img.url?.startsWith("https://"))
    .sort((a, b) => a.width - b.width);
  return (list.find((img) => img.width >= 64) ?? list[list.length - 1])?.url;
}

function toTrack(value: unknown): MusicItem | undefined {
  const track = asRecord(value);
  const name = str(track?.name);
  const url = track && spotifyUrl(track);
  if (!track || !name || !url) return undefined;
  const album = asRecord(track.album);
  const artists = Array.isArray(track.artists)
    ? track.artists.map((a) => str(asRecord(a)?.name)).filter((n): n is string => !!n)
    : [];
  return {
    name,
    url,
    artists: artists.length ? artists : undefined,
    album: str(album?.name),
    imageUrl: pickImage(album?.images),
  };
}

function toArtist(value: unknown): MusicItem | undefined {
  const artist = asRecord(value);
  const name = str(artist?.name);
  const url = artist && spotifyUrl(artist);
  if (!artist || !name || !url) return undefined;
  return { name, url, imageUrl: pickImage(artist.images) };
}
