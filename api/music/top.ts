/**
 * GET /api/music/top?type=tracks|artists&range=short_term|medium_term|long_term (spec 004):
 * the owner's top 20. Logic in ../_lib/spotify.ts.
 */
import { musicTop } from "../_lib/spotify.js";

export function GET(request: Request): Promise<Response> {
  return musicTop(new URL(request.url));
}
