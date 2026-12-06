interface SectionHeadingProps {
  id: string;
  index: string;
  command: string;
  title: string;
  /** Use on dark blocks (contact). */
  tone?: "page" | "term";
}

/** `01 · $ npm ls --depth=0` label above the section title. */
export function SectionHeading({ id, index, command, title, tone = "page" }: SectionHeadingProps) {
  return (
    <div data-reveal="up" className="mb-8">
      <p className={`font-mono text-sm ${tone === "page" ? "text-accent" : "text-term-role"}`}>
        {index} · <span aria-hidden="true">$ </span>
        {command}
      </p>
      <h2 id={id} className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
        {title}
      </h2>
    </div>
  );
}
