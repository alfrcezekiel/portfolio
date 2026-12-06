import { profile, site } from "@/data/portfolio";
import { useTypewriter } from "@/hooks/useTypewriter";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Cursor } from "@/components/ui/Cursor";
import { Section } from "@/components/Section";
import { HeroTerminal } from "@/components/HeroTerminal";
import { HeroPortrait } from "@/components/HeroPortrait";

export function Hero() {
  // One typewriter for the hero line and the terminal, so they stay in sync.
  const typed = useTypewriter(profile.roles);
  const currentRole = profile.roles[typed.index];

  return (
    <Section
      id="about"
      withHeading={false}
      className="grid items-center gap-10 pt-12 pb-16 sm:pt-12 sm:pb-16 lg:grid-cols-2 lg:gap-14 lg:pt-20 lg:pb-24"
    >
      <div>
        <p
          data-reveal="up"
          className="inline-flex items-center gap-2 rounded-full border border-ok-line bg-ok-bg px-3 py-1 font-mono text-xs text-ok-fg"
        >
          <span aria-hidden="true" className="size-2 rounded-full bg-current" />
          {profile.status}
        </p>

        <h1 id="about-title" data-reveal="up" className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
          Hi, I'm {profile.nickname}.
        </h1>

        <p data-reveal="up" className="mt-4 min-h-7 font-mono text-base text-muted sm:text-lg">
          I'm a{" "}
          <span className="text-accent" aria-hidden="true">
            {typed.text}
            <Cursor />
          </span>
          {/* Screen readers hear each role once, when it is fully typed. */}
          <span className="sr-only" aria-live="polite">
            {typed.complete ? currentRole : ""}
          </span>
        </p>

        <p data-reveal="up" className="mt-5 max-w-xl text-base leading-7 text-muted">{profile.intro}</p>

        <div data-reveal="up" className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink jumpTo="projects" className="w-full sm:w-auto">
            View Projects <span aria-hidden="true">→</span>
          </ButtonLink>
          <ButtonLink
            href={site.resumeHref}
            download={site.resumeFileName}
            variant="outline"
            className="hidden sm:inline-flex"
          >
            Download Resume <span aria-hidden="true">↓</span>
          </ButtonLink>
        </div>
      </div>

      {/* Photo stage on the right, terminal overlapping its lower left. */}
      <div className="relative">
        <HeroPortrait data-reveal="right" className="mx-auto w-[66%] sm:mr-0 sm:ml-auto sm:w-[50%] lg:w-[60%]" />
        <div data-reveal="up" className="relative z-10 -mt-[18%] w-[94%] sm:-mt-[20%] sm:w-[80%] lg:-mt-[22%] lg:w-[84%]">
          <HeroTerminal role={typed.text} roleIndex={typed.index} roleCount={profile.roles.length} />
        </div>
      </div>
    </Section>
  );
}
