import { stack } from "@/data/portfolio";
import { Section } from "@/components/Section";
import { Marquee } from "@/components/stack/Marquee";
import { InstallLog } from "@/components/stack/InstallLog";
import { StackGrid } from "@/components/stack/StackGrid";

export function TechStack() {
  return (
    <Section id="stack">
      <div data-reveal="fade">
        <Marquee stack={stack} />
      </div>
      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div data-reveal="left">
          <InstallLog />
        </div>
        <div data-reveal="right">
          <StackGrid />
        </div>
      </div>
    </Section>
  );
}
