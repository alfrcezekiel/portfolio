import { projects, type Project } from "@/data/portfolio";
import { Section } from "@/components/Section";
import { Chip } from "@/components/ui/Chip";

function ProjectCard({ project }: { project: Project }) {
  return (
    <article
      id={`project-${project.id}`}
      tabIndex={-1}
      data-focus-target
      aria-labelledby={`project-${project.id}-title`}
      className="group flex scroll-mt-24 flex-col overflow-hidden rounded-card border border-line bg-surface transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgb(0_0_0/0.3)] focus-visible:-translate-y-1"
    >
      <div className="aspect-video border-b border-line bg-bg">
        {project.image ? (
          <img
            src={project.image}
            alt={`Screenshot of ${project.title}`}
            loading="lazy"
            decoding="async"
            className="size-full object-cover object-top"
          />
        ) : (
          // TODO: add a screenshot for this project.
          <div className="screenshot-placeholder flex size-full items-center justify-center font-mono text-xs text-muted">
            screenshot · coming soon
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="font-mono text-xs text-muted">{project.meta}</p>
        <h3 id={`project-${project.id}-title`} className="mt-1 text-lg font-semibold">
          {project.title}
        </h3>
        <p className="mt-2 text-sm leading-6 text-muted">{project.description}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Built with">
          {project.stack.map((tech) => (
            <li key={tech}>
              <Chip>{tech}</Chip>
            </li>
          ))}
        </ul>
        {project.links.length > 0 && (
          <ul className="mt-auto flex flex-wrap gap-x-4 pt-4">
            {project.links.map((link) => (
              <li key={link.label}>
                {link.href ? (
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center font-mono text-sm text-accent hover:text-accent-hover hover:underline"
                  >
                    {link.label} <span aria-hidden="true">&nbsp;↗</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  <span className="inline-flex min-h-11 items-center font-mono text-sm text-muted">
                    {link.label} · link pending
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

export function Projects() {
  return (
    <Section id="projects">
      <div className="grid gap-6 md:grid-cols-2">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </Section>
  );
}
