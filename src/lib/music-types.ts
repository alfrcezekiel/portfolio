/** Shapes returned by the /api/music/* functions (spec 004) and read by the hero terminal. */

export interface MusicItem {
  /** Track or artist name, exactly as Spotify gives it. */
  name: string;
  artists?: string[];
  album?: string;
  imageUrl?: string;
  /** The item's open.spotify.com link. */
  url: string;
  /** ISO time, only for recently played tracks. */
  playedAt?: string;
}

export interface MusicList {
  items: MusicItem[];
}

export interface MusicError {
  error: "music_unavailable" | "bad_request";
}
