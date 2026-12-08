import {
  certificates,
  contact,
  navLinks,
  projects,
  sectionCommands,
  skills,
  stack,
  stackCategories,
  type SectionId,
} from "@/data/portfolio";
import { goShortcuts } from "@/lib/shortcuts";
import type { StackFilter } from "@/lib/stack-filter";

export type PaletteAction = "download-resume" | "copy-email" | "toggle-theme";

export type PaletteRun =
  | { type: "jump"; target: string; stackFilter?: StackFilter }
  | { type: "action"; action: PaletteAction };

export interface PaletteItem {
  id: string;
  icon: string;
  label: string;
  sub: string;
  /** Mono text on the right. `keys` renders as keyboard keys. */
  hint: { text: string; keys?: boolean };
  run: PaletteRun;
}

export interface PaletteGroup {
  heading: string;
  items: PaletteItem[];
}

const navSubs: Partial<Record<SectionId, string>> = {
  about: "Who I am",
  activity: "GitHub, WakaTime and Strava, live",
  music: "Recent plays, top tracks and artists",
  stack: "Languages, frameworks, databases",
  projects: "Things I've built",
  experience: "Work history",
  skills: "AI, web security, testing, soft skills",
  certificates: "Certificates & awards",
  interests: "What I'm into",
};

const navTitles: Partial<Record<SectionId, string>> = { about: "About", certificates: "Certificates" };

const navTitle = (id: SectionId) =>
  navTitles[id] ?? (id in sectionCommands ? sectionCommands[id as keyof typeof sectionCommands].title : id);

/** NAVIGATE covers every section except contact (that one has its own actions). */
const navigateIds: SectionId[] = navLinks.map((l) => l.id).filter((id) => id !== "contact");

export function buildPaletteGroups({ isDark }: { isDark: boolean }): PaletteGroup[] {
  return [
    {
      heading: "Navigate",
      items: navigateIds.map((id) => ({
        id: `nav-${id}`,
        icon: "→",
        label: navTitle(id),
        sub: navSubs[id] ?? "",
        hint: goShortcuts[id] ? { text: `g ${goShortcuts[id]}`, keys: true } : { text: "" },
        run: { type: "jump", target: id },
      })),
    },
    {
      heading: "Projects",
      items: projects.map((p) => ({
        id: `project-${p.id}`,
        icon: "▸",
        label: p.title,
        sub: p.genre,
        hint: { text: "project" },
        run: { type: "jump", target: `project-${p.id}` },
      })),
    },
    {
      heading: "Skills",
      items: [
        ...stackCategories.map((c) => ({
          id: `stack-${c.id}`,
          icon: "#",
          label: c.label,
          sub: `Tech stack · ${stack.filter((s) => s.category === c.id).length} items`,
          hint: { text: "stack" },
          run: { type: "jump" as const, target: "stack-grid", stackFilter: c.id },
        })),
        ...skills.map((g) => ({
          id: `skill-${g.id}`,
          icon: "#",
          label: g.title,
          sub: g.todo ? "Coming soon" : g.items.join(", "),
          hint: { text: "skill" },
          run: { type: "jump" as const, target: `skill-${g.id}` },
        })),
      ],
    },
    {
      heading: "Certificates",
      items: certificates.map((c) => ({
        id: `cert-${c.id}`,
        icon: c.kind === "award" ? "★" : "✓",
        label: c.rank ? `${c.title} · ${c.rank}` : c.title,
        sub: [c.issuer, c.date].filter(Boolean).join(" · "),
        hint: { text: c.kind === "award" ? "award" : "cert" },
        run: { type: "jump", target: `cert-${c.id}` },
      })),
    },
    {
      heading: "Actions",
      items: [
        {
          id: "action-resume",
          icon: "↓",
          label: "Download Resume",
          sub: "resume.pdf",
          hint: { text: "pdf" },
          run: { type: "action", action: "download-resume" },
        },
        {
          id: "action-copy-email",
          icon: "@",
          label: "Copy Email",
          sub: contact.email,
          hint: { text: "copy" },
          run: { type: "action", action: "copy-email" },
        },
        {
          id: "action-theme",
          icon: "◐",
          label: "Toggle Dark Theme",
          sub: isDark ? "Switch to light" : "Switch to dark",
          hint: { text: "theme" },
          run: { type: "action", action: "toggle-theme" },
        },
      ],
    },
  ];
}

/** Every search word must appear in the label, sub-line or group name. */
export function paletteFilter(_value: string, search: string, keywords?: string[]): number {
  const haystack = (keywords ?? []).join(" ").toLowerCase();
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  return words.every((w) => haystack.includes(w)) ? 1 : 0;
}
