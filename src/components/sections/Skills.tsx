import { skills } from "@/data/portfolio";
import { Section } from "@/components/Section";
import { Chip } from "@/components/ui/Chip";
import { cn } from "@/lib/utils";

export function Skills() {
  return (
    <Section id="skills">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((group) => (
          <article
            key={group.id}
            id={`skill-${group.id}`}
            tabIndex={-1}
            data-focus-target
            aria-labelledby={`skill-${group.id}-title`}
            className={cn(
              "scroll-mt-24 rounded-card border p-5",
              group.todo ? "border-dashed border-muted/50 bg-transparent" : "border-line bg-surface",
            )}
          >
            <p className="font-mono text-xs text-accent">{group.dir}</p>
            <h3 id={`skill-${group.id}-title`} className="mt-1 font-semibold">
              {group.title}
            </h3>
            {group.todo ? (
              <p className="mt-3 font-mono text-sm text-muted">
                <span className="rounded-chip border border-dashed border-muted/60 px-1.5 py-0.5 text-xs">TODO</span>{" "}
                coming soon
              </p>
            ) : (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <li key={item}>
                    <Chip>{item}</Chip>
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </Section>
  );
}
