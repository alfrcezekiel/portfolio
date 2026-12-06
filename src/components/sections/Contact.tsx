import { contact, sectionCommands, site } from "@/data/portfolio";
import { Section } from "@/components/Section";
import { SectionHeading } from "@/components/SectionHeading";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { LinkedInIcon, MailIcon } from "@/components/ui/icons";

const linkClass = "inline-flex min-h-11 items-center gap-3 break-all text-term-fg hover:text-term-role";

export function Contact() {
  const { index, command } = sectionCommands.contact;
  return (
    <Section id="contact" withHeading={false}>
      <div data-reveal="scale" className="rounded-card border border-term-line bg-term p-6 text-term-fg sm:p-10">
        <SectionHeading
          id="contact-title"
          index={index}
          command={command}
          title="Let's build something together."
          tone="term"
        />
        <ul className="-mt-2 space-y-1 font-mono text-sm">
          <li>
            <a href={`mailto:${contact.email}`} className={linkClass}>
              <MailIcon className="shrink-0 text-term-prompt" />
              {contact.email}
            </a>
          </li>
          <li>
            <a href={contact.linkedin.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
              <LinkedInIcon className="shrink-0 text-term-path" />
              {contact.linkedin.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
        </ul>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={`mailto:${contact.email}`}>Email me</ButtonLink>
          <ButtonLink href={site.resumeHref} download={site.resumeFileName} variant="outline-dark">
            Resume <span aria-hidden="true">↓</span>
          </ButtonLink>
        </div>
      </div>
    </Section>
  );
}
