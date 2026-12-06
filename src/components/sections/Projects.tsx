import { projects, type Project, type ProjectLink, type ProjectType } from "@/data/portfolio";
import { Section } from "@/components/Section";
import { Chip } from "@/components/ui/Chip";
import { GitHubIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

const typeLabel: Record<ProjectType, string> = {
  personal: "Personal project",
  academic: "Academic project",
  internship: "Internship project",
};

const typeDot: Record<ProjectType, string> = {
  personal: "bg-accent",
  academic: "bg-[#2563eb] dark:bg-[#60a5fa]",
  internship: "bg-ok-fg",
};

function TypeBadge({ type }: { type: ProjectType }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface/95 px-2.5 py-1 font-mono text-[11px] text-fg shadow-sm backdrop-blur">
      <span aria-hidden="true" className={cn("size-2 rounded-full", typeDot[type])} />
      {typeLabel[type]}
    </span>
  );
}

function LinkItem({ link }: { link: ProjectLink }) {
  const isGitHub = /github/i.test(link.label);
  if (!link.href) {
    return (
      <span className="inline-flex min-h-11 items-center gap-1.5 font-mono text-sm text-muted">
        {isGitHub && <GitHubIcon width={16} height={16} />}
        {link.label} · pending
      </span>
    );
  }
  return (
    <a
      href={link.href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-1.5 font-mono text-sm text-accent hover:text-accent-hover hover:underline"
    >
      {isGitHub && <GitHubIcon width={16} height={16} />}
      {link.label}
      {!isGitHub && <span aria-hidden="true">↗</span>}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <article
      id={`project-${project.id}`}
      tabIndex={-1}
      data-focus-target
      data-reveal="up"
      aria-labelledby={`project-${project.id}-title`}
      className="group flex scroll-mt-24 flex-col overflow-hidden rounded-card border border-line bg-surface transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_-20px_rgb(0_0_0/0.3)] focus-visible:-translate-y-1"
    >
      <div className="relative aspect-video border-b border-line bg-bg">
        {project.image ? (
          <img
            src={project.image}
            alt={`Screenshot of ${project.title}`}
            loading="lazy"
            decoding="async"
            className={cn(
              "absolute inset-0 size-full",
              project.imageFit === "contain" ? "object-contain p-3" : "object-cover object-top",
            )}
          />
        ) : (
          // TODO: add a screenshot for this project.
          <div className="screenshot-placeholder flex size-full items-center justify-center font-mono text-xs text-muted">
            screenshot · coming soon
          </div>
        )}
        {project.type && (
          <div className="absolute top-3 left-3">
            <TypeBadge type={project.type} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="font-mono text-xs text-muted">{project.genre}</p>
        <h3 id={`project-${project.id}-title`} className="mt-1 text-lg leading-snug font-semibold">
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
          <ul className="mt-auto flex flex-wrap gap-x-5 border-t border-line pt-2" aria-label="Links">
            {project.links.map((link) => (
              <li key={link.label}>
                <LinkItem link={link} />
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
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </Section>
  );
}
