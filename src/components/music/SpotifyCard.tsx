import { useId, useState } from "react";
import spotifyLogo from "@/assets/spotify/Spotify_Full_Logo_RGB_Green.webp";
import { musicCopy, musicPreviewCount, spotifyProfileUrl } from "@/data/music";
import type { MusicItem } from "@/lib/music-types";
import { ago } from "@/lib/time";

/**
 * One Spotify list in the Music Taste section (spec 004), following Spotify's display rules: the
 * official green full logo on pure black, never stretched or recoloured; a sans-serif stack and
 * Spotify's palette; every item links to Spotify; art unmodified apart from a 4px radius; titles
 * exactly as given, with the full text in `title` when cut off. Pure black in both site themes.
 * Shows 5 rows first, then up to 20 with "Show all".
 */

/** The logo file's own size, so the browser keeps its ratio while CSS sets the height. */
const LOGO_WIDTH = 2000;
const LOGO_HEIGHT = 548;
const MAX_ITEMS = 20;
const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';

export type SpotifyCardState = { status: "loading" } | { status: "offline" } | { status: "ready"; items: MusicItem[] };

interface SpotifyCardProps {
  title: string;
  state: SpotifyCardState;
  /** Top lists show 1–20; the recent list shows when each track was played. */
  ranked: boolean;
  /** Clock for "12 min ago" (defaults to now). */
  now?: number;
}

export function SpotifyCard({ title, state, ranked, now }: SpotifyCardProps) {
  const headingId = useId();
  const [expanded, setExpanded] = useState(false);
  const all = state.status === "ready" ? state.items.slice(0, MAX_ITEMS) : [];
  const list = expanded ? all : all.slice(0, musicPreviewCount);

  return (
    <section
      aria-labelledby={headingId}
      // `contain: inline-size`: long one-line titles must not widen the layout on phones; the card
      // takes its column's width and cuts titles with "…" instead.
      className="flex flex-col rounded-lg bg-[#000000] p-4 text-[#FFFFFF] [contain:inline-size]"
      style={{ fontFamily: SANS }}
    >
      <header className="mb-2 flex items-center justify-between gap-4">
        <img
          src={spotifyLogo}
          alt="Spotify"
          width={LOGO_WIDTH}
          height={LOGO_HEIGHT}
          className="h-6 w-auto max-w-none shrink-0"
        />
        <h3 id={headingId} className="min-w-0 truncate text-right text-sm font-bold" title={title}>
          {title}
        </h3>
      </header>

      {state.status !== "ready" ? (
        <p role="status" className="py-3 text-sm text-[#B3B3B3]">
          {state.status === "loading" ? musicCopy.loading : musicCopy.offline}
        </p>
      ) : list.length === 0 ? (
        <p className="py-3 text-sm text-[#B3B3B3]">{musicCopy.empty}</p>
      ) : (
        <ol className="divide-y divide-[#282828]">
          {list.map((item, i) => {
            const sub = [item.artists?.join(", "), item.album].filter(Boolean).join(" · ");
            return (
              <li key={`${item.url}-${item.playedAt ?? i}`}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-12 items-center gap-3 rounded-[4px] py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-[#1ED760]"
                >
                  {ranked && (
                    <span className="w-5 shrink-0 text-right text-xs tabular-nums text-[#B3B3B3]">{i + 1}</span>
                  )}
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt=""
                      width={48}
                      height={48}
                      loading="lazy"
                      decoding="async"
                      className="size-10 shrink-0 rounded-[4px] object-contain sm:size-12"
                    />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold group-hover:text-[#1ED760]" title={item.name}>
                      {item.name}
                    </span>
                    {sub && (
                      <span className="block truncate text-xs text-[#B3B3B3]" title={sub}>
                        {sub}
                      </span>
                    )}
                  </span>
                  {!ranked && item.playedAt && (
                    <time dateTime={item.playedAt} className="shrink-0 text-xs whitespace-nowrap text-[#B3B3B3]">
                      {ago(item.playedAt, now)}
                    </time>
                  )}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            );
          })}
        </ol>
      )}

      {all.length > musicPreviewCount && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((open) => !open)}
          className="mt-1 min-h-11 self-start rounded-[4px] text-xs font-bold text-[#B3B3B3] outline-none hover:text-[#FFFFFF] focus-visible:ring-2 focus-visible:ring-[#1ED760]"
        >
          {expanded ? musicCopy.showFewer : musicCopy.showAll(all.length)}
        </button>
      )}

      <footer className="mt-auto border-t border-[#282828] pt-1">
        <a
          href={spotifyProfileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center rounded-[4px] text-xs font-bold tracking-[0.1em] outline-none hover:text-[#1ED760] focus-visible:ring-2 focus-visible:ring-[#1ED760]"
        >
          {musicCopy.listen}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </footer>
    </section>
  );
}
