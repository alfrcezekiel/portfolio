import { experience } from "@/data/portfolio";
import { Section } from "@/components/Section";

export function Experience() {
  return (
    <Section id="experience">
      <ol className="relative ml-2 border-l border-line">
        {experience.map((entry) => (
          <li key={entry.id} data-reveal="left" className="relative pb-10 pl-7 last:pb-0">
            <span
              aria-hidden="true"
              className={`absolute top-1.5 -left-[7px] size-3.5 rounded-full border-2 border-bg ${
                entry.kind === "education" ? "bg-term-path" : "bg-accent"
              }`}
            />
            <p className="font-mono text-xs text-muted">
              <span className="text-accent">{entry.hash}</span> · {entry.date}
            </p>
            <h3 className="mt-1 text-base font-semibold sm:text-lg">{entry.title}</h3>
            <p className="text-sm text-muted">{entry.org}</p>
            {entry.description && <p className="mt-2 max-w-2xl text-sm leading-6">{entry.description}</p>}
          </li>
        ))}
      </ol>
    </Section>
  );
}
