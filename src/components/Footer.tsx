import { contact, profile } from "@/data/portfolio";
import { GitHubIcon } from "@/components/ui/icons";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div data-reveal="fade" className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 font-mono text-xs text-muted sm:flex-row sm:px-6">
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
        <a
          href={contact.github.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 hover:text-accent"
        >
          <GitHubIcon width={16} height={16} />
          {contact.github.label}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </footer>
  );
}
