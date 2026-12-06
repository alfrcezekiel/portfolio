import { useEffect, useRef, type HTMLAttributes } from "react";
import cutout from "@/assets/profile/fric-cutout.webp";
import cutoutSmall from "@/assets/profile/fric-cutout-380.webp";
import { profile } from "@/data/portfolio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

/**
 * The hero "stage": a framed panel with a dot grid, a big outlined FRIC behind,
 * and the background-free photo standing in front, its head stepping out over
 * the top edge. On scroll the photo and the backdrop drift at different speeds.
 */
export function HeroPortrait({ className, ...rest }: HTMLAttributes<HTMLElement> & { "data-reveal"?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const { top, height } = el.getBoundingClientRect();
      // 0 while the stage sits in its starting place, 1 once it has scrolled out.
      const progress = Math.min(1, Math.max(0, -top / height));
      el.style.setProperty("--stage-progress", progress.toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [reduced]);

  return (
    <figure ref={ref} {...rest} className={cn("hero-stage relative", className)}>
      {/* The panel. Its top edge sits below the head so the photo steps out of it. */}
      <div aria-hidden="true" className="hero-stage-panel absolute inset-x-0 top-[16%] bottom-0 overflow-hidden rounded-[28px] border border-line">
        <div className="hero-stage-grid absolute inset-0" />
        <span className="hero-stage-word absolute inset-x-0 top-[5%] text-center font-mono leading-none font-bold">
          {profile.nickname.toUpperCase()}
        </span>
        <span className="hero-stage-ring absolute top-[8%] left-1/2 aspect-square w-[78%] -translate-x-1/2 rounded-full" />
      </div>

      <img
        src={cutout}
        srcSet={`${cutoutSmall} 380w, ${cutout} 760w`}
        // About 64% of the stage: ~220px on phones, up to ~240px on desktop.
        sizes="(min-width: 1024px) 240px, (min-width: 640px) 200px, 45vw"
        alt={`Photo of ${profile.name}`}
        width={760}
        height={1385}
        decoding="async"
        fetchPriority="high"
        className="hero-stage-photo relative z-[1] mx-auto block h-auto w-[64%] select-none"
        draggable={false}
      />

      <figcaption className="hero-stage-chip absolute top-[22%] -left-3 z-[2] inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/90 px-3 py-1.5 font-mono text-[11px] text-fg shadow-sm backdrop-blur sm:-left-5">
        <span aria-hidden="true" className="text-accent">
          ◉
        </span>
        {profile.locationShort}
      </figcaption>
    </figure>
  );
}
