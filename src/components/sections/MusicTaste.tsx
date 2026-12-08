import { useRef, useState } from "react";
import {
  defaultMusicRange,
  musicCopy,
  musicEndpoint,
  musicRangeOptions,
  type MusicRange,
  type TopType,
} from "@/data/music";
import { useApi } from "@/hooks/useApi";
import { useInView } from "@/hooks/useInView";
import type { MusicList } from "@/lib/music-types";
import { cn } from "@/lib/utils";
import { Section } from "@/components/Section";
import { SpotifyCard, type SpotifyCardState } from "@/components/music/SpotifyCard";

/**
 * 08 · Music Taste (spec 004): the owner's recently played tracks, top tracks and top artists from
 * Spotify, in three headed cards. One switch sets the range of both top lists. Each card fetches on
 * its own once the section is near, so a failing list only changes its own card.
 */
export function MusicTaste() {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, 0);
  const [range, setRange] = useState<MusicRange>(defaultMusicRange);

  return (
    <Section id="music">
      <div ref={ref}>
        <div data-reveal="up" className="mb-6 flex justify-stretch sm:justify-end">
          <div
            role="group"
            aria-label={musicCopy.rangeGroupLabel}
            className="grid w-full grid-cols-3 rounded-btn border border-line p-1 font-mono text-xs sm:w-auto"
          >
            {musicRangeOptions.map((option) => (
              <button
                key={option.range}
                type="button"
                aria-pressed={range === option.range}
                onClick={() => setRange(option.range)}
                className={cn(
                  "min-h-11 rounded-[6px] px-3 transition-colors focus-visible:outline-2 focus-visible:outline-accent",
                  range === option.range ? "bg-accent text-accent-fg" : "text-muted hover:text-fg",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div data-reveal="up" className="grid items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Keyed by URL: a new range starts a fresh fetch and collapses "Show all". */}
          <MusicCard key="recent" path={musicEndpoint({ kind: "recent" })} enabled={near} title={musicCopy.titles.recent} ranked={false} />
          <TopCard type="tracks" range={range} enabled={near} />
          <TopCard type="artists" range={range} enabled={near} />
        </div>

        <p data-reveal="fade" className="mt-6 max-w-3xl text-sm text-muted">
          {musicCopy.privacy}
        </p>
      </div>
    </Section>
  );
}

function TopCard({ type, range, enabled }: { type: TopType; range: MusicRange; enabled: boolean }) {
  const path = musicEndpoint({ kind: "top", type, range });
  return <MusicCard key={path} path={path} enabled={enabled} title={musicCopy.titles.top(type, range)} ranked />;
}

function MusicCard({ path, enabled, title, ranked }: { path: string; enabled: boolean; title: string; ranked: boolean }) {
  const api = useApi<MusicList>(path, enabled);
  return <SpotifyCard title={title} state={toCardState(api)} ranked={ranked} />;
}

function toCardState(api: ReturnType<typeof useApi<MusicList>>): SpotifyCardState {
  if (api.status === "ok") {
    return Array.isArray(api.data.items) ? { status: "ready", items: api.data.items } : { status: "offline" };
  }
  return api.status === "error" ? { status: "offline" } : { status: "loading" };
}
