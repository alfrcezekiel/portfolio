import { interests } from "@/data/portfolio";
import { Section } from "@/components/Section";

export function Interests() {
  return (
    <Section id="interests">
      <ul className="flex flex-wrap gap-2">
        {interests.map((interest) => (
          <li
            key={interest}
            data-reveal="scale"
            className="rounded-full border border-line bg-surface px-4 py-2 font-mono text-sm text-fg"
          >
            {interest}
          </li>
        ))}
      </ul>
    </Section>
  );
}
