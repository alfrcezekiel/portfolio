/** GET /api/music/recent (spec 004): the owner's last 20 Spotify plays. Logic in ../_lib/spotify.ts. */
import { musicRecent } from "../_lib/spotify.js";

export function GET(): Promise<Response> {
  return musicRecent();
}
