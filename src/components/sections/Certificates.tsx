import { certificates } from "@/data/portfolio";
import { Section } from "@/components/Section";

export function Certificates() {
  return (
    <Section id="certificates">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {certificates.map((cert) => (
          <article
            key={cert.id}
            id={`cert-${cert.id}`}
            tabIndex={-1}
            data-focus-target
            data-reveal="up"
            aria-labelledby={`cert-${cert.id}-title`}
            className="flex scroll-mt-24 gap-4 rounded-card border border-line bg-surface p-5"
          >
            <span
              aria-hidden="true"
              className={`flex size-10 shrink-0 items-center justify-center rounded-[10px] font-mono text-lg ${
                cert.kind === "award" ? "bg-accent-tint text-accent" : "bg-ok-bg text-ok-fg"
              }`}
            >
              {cert.kind === "award" ? "★" : "✓"}
            </span>
            <div className="min-w-0">
              <p className="font-mono text-xs text-muted">
                <span className="sr-only">{cert.kind === "award" ? "Award" : "Certificate"}, </span>
                {cert.date}
              </p>
              <h3 id={`cert-${cert.id}-title`} className="mt-1 font-semibold leading-snug">
                {cert.title}
              </h3>
              {(cert.issuer || cert.rank) && <p className="mt-1 text-sm text-muted">{cert.rank ?? cert.issuer}</p>}
              {cert.href && (
                <a
                  href={cert.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex min-h-11 items-center font-mono text-sm text-accent hover:text-accent-hover hover:underline"
                >
                  View certificate <span aria-hidden="true">&nbsp;↗</span>
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
