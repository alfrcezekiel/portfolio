/**
 * All site content lives here. Components only read from this file.
 * Search for "TODO" to find placeholders that still need real values.
 */
import clinicScreenshot from "@/assets/projects/clinic-management-system.png";
import weitScreenshot from "@/assets/projects/weit.png";

/* ---------------------------------------------------------------- types */

export type SectionId =
  | "about"
  | "stack"
  | "projects"
  | "experience"
  | "skills"
  | "certificates"
  | "interests"
  | "contact";

export interface NavLink {
  id: SectionId;
  label: string;
}

export interface Profile {
  name: string;
  nickname: string;
  headline: string;
  location: string;
  locationShort: string;
  status: string;
  intro: string;
  roles: string[];
  /** Chips shown by `ls ./stack` in the hero terminal. */
  heroStack: string[];
}

export interface Contact {
  email: string;
  linkedin: { label: string; href: string };
  github: { label: string; href: string };
}

export type StackCategory = "language" | "framework" | "database";

export interface StackItem {
  name: string;
  category: StackCategory;
  usedIn: string;
  /** Package name printed by the fake `npm install` log. */
  pkg: string;
  /** Two-letter badge text. */
  monogram: string;
  /** Badge background. Every color is checked for 4.5:1 with its text. */
  color: string;
  /** Use dark badge text instead of white (for light badge colors). */
  darkText?: boolean;
}

export interface StackCategoryMeta {
  id: StackCategory;
  label: string;
  /** Label printed in the install log. */
  logLabel: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  /** Short mono label, e.g. `tools/`. */
  dir: string;
  items: string[];
  /** Render as a dashed TODO card. */
  todo?: boolean;
}

export interface ProjectLink {
  label: string;
  /** Leave undefined while the link is not ready: it renders as "pending". */
  href?: string;
}

export interface Project {
  id: string;
  title: string;
  meta: string;
  description: string;
  stack: string[];
  links: ProjectLink[];
  /** Leave undefined to show the screenshot placeholder. */
  image?: string;
}

export interface ExperienceEntry {
  id: string;
  /** Fake short commit hash for the git-log look. */
  hash: string;
  date: string;
  title: string;
  org: string;
  description?: string;
  kind: "work" | "education";
}

export interface Certificate {
  id: string;
  kind: "certificate" | "award";
  title: string;
  issuer?: string;
  rank?: string;
  date: string;
  /** TODO: add a link once the certificate is online. */
  href?: string;
}

/* -------------------------------------------------------------- content */

export const site = {
  url: "https://aelfricezekielamor.vercel.app",
  /** TODO: résumé at public/resume.pdf predates the internship and faculty role. */
  resumeHref: "/resume.pdf",
  resumeFileName: "Aelfric-Ezekiel-Amor-Resume.pdf",
} as const;

export const navLinks: NavLink[] = [
  { id: "about", label: "about" },
  { id: "stack", label: "stack" },
  { id: "projects", label: "projects" },
  { id: "experience", label: "experience" },
  { id: "skills", label: "skills" },
  { id: "certificates", label: "certificates" },
  { id: "contact", label: "contact" },
];

export const profile: Profile = {
  name: "Aelfric Ezekiel Amor",
  nickname: "Iwiwi",
  headline: "Full-stack developer",
  location: "Iloilo City, Philippines",
  locationShort: "Iloilo City, PH",
  status: "Open to junior / full-stack roles",
  intro:
    "Full-stack developer from Iloilo City, Philippines. I build web apps with Next.js, NestJS and PostgreSQL, and I have taught networking and database fundamentals.",
  roles: [
    "Full-stack Developer",
    "Next.js + NestJS Engineer",
    "PostgreSQL & Supabase Builder",
    "Former IT Educator",
    "Linux Tinkerer",
    "AI Agent Orchestrator",
  ],
  heroStack: ["TypeScript", "Next.js", "NestJS", "PostgreSQL", "Supabase"],
};

export const contact: Contact = {
  email: "amoraelfricezekiel@gmail.com",
  linkedin: {
    label: "linkedin.com/in/aelfric-ezekielamor",
    href: "https://www.linkedin.com/in/aelfric-ezekielamor",
  },
  github: {
    label: "github.com/alfrcezekiel",
    href: "https://github.com/alfrcezekiel",
  },
};

export const stackCategories: StackCategoryMeta[] = [
  { id: "language", label: "Languages", logLabel: "language" },
  { id: "framework", label: "Frameworks & libraries", logLabel: "framework/library" },
  { id: "database", label: "Database", logLabel: "database" },
];

export const stack: StackItem[] = [
  // Languages
  { name: "TypeScript", category: "language", usedIn: "Lakat Iloilo", pkg: "typescript", monogram: "TS", color: "#2f6fb3" },
  { name: "JavaScript", category: "language", usedIn: "WeIT shop", pkg: "javascript", monogram: "JS", color: "#f7df1e", darkText: true },
  { name: "HTML/CSS", category: "language", usedIn: "every project", pkg: "html-css", monogram: "HC", color: "#c2410c" },
  { name: "PHP", category: "language", usedIn: "Help Center", pkg: "php", monogram: "Ph", color: "#4f5b93" },
  { name: "Python", category: "language", usedIn: "coursework", pkg: "python", monogram: "Py", color: "#306998" },
  { name: "Java", category: "language", usedIn: "coursework", pkg: "java", monogram: "Jv", color: "#b45309" },
  { name: "SQL", category: "language", usedIn: "every backend", pkg: "sql", monogram: "SQ", color: "#0e7490" },
  // Frameworks & libraries
  { name: "Next.js", category: "framework", usedIn: "Lakat Iloilo", pkg: "next", monogram: "Nx", color: "#18181b" },
  { name: "React.js", category: "framework", usedIn: "Lakat Iloilo", pkg: "react", monogram: "Re", color: "#61dafb", darkText: true },
  { name: "NestJS", category: "framework", usedIn: "Module Tracker", pkg: "@nestjs/core", monogram: "Ns", color: "#be123c" },
  { name: "Express.js", category: "framework", usedIn: "WeIT shop", pkg: "express", monogram: "Ex", color: "#3f3f46" },
  { name: "Tailwind CSS", category: "framework", usedIn: "Lakat Iloilo", pkg: "tailwindcss", monogram: "Tw", color: "#155e75" },
  { name: "Bootstrap", category: "framework", usedIn: "school projects", pkg: "bootstrap", monogram: "Bs", color: "#7952b3" },
  { name: "jQuery + AJAX", category: "framework", usedIn: "Help Center", pkg: "jquery", monogram: "jQ", color: "#0769ad" },
  { name: "EJS", category: "framework", usedIn: "WeIT shop", pkg: "ejs", monogram: "Ej", color: "#a91e50" },
  { name: "TypeORM", category: "framework", usedIn: "Module Tracker", pkg: "typeorm", monogram: "TO", color: "#9a3412" },
  // Database
  { name: "PostgreSQL", category: "database", usedIn: "Lakat Iloilo", pkg: "pg", monogram: "Pg", color: "#336791" },
  { name: "MySQL", category: "database", usedIn: "WeIT shop", pkg: "mysql2", monogram: "My", color: "#00758f" },
];

export const skills: SkillGroup[] = [
  { id: "tools", title: "Tools", dir: "tools/", items: ["Git", "GitHub", "Node.js", "Bun.js", "Postman", "Apidog", "MS Office"] },
  {
    id: "ai",
    title: "AI & Automation",
    dir: "ai-automation/",
    items: ["AI-assisted development", "Claude", "Claude Code", "Gemini", "ChatGPT"],
  },
  { id: "devops", title: "DevOps & Deployment", dir: "devops/", items: ["Vercel", "Railway", "Supabase", "Docker"] },
  // TODO: fill in Web Security skills.
  { id: "web-security", title: "Web Security", dir: "web-security/", items: [], todo: true },
  // TODO: fill in Code Testing skills.
  { id: "code-testing", title: "Code Testing", dir: "code-testing/", items: [], todo: true },
  {
    id: "soft",
    title: "Soft skills",
    dir: "soft-skills/",
    items: ["Communication", "Collaboration", "Problem solving", "Teamwork", "Decision making"],
  },
];

export const projects: Project[] = [
  {
    id: "lakat-iloilo",
    title: "Lakat Iloilo",
    meta: "geo-tourism · web app",
    description:
      "Geo-tourism discovery platform for Iloilo Province and City: mountains, landmarks, food and hotels on interactive maps.",
    stack: ["Next.js", "NestJS", "Supabase", "PostGIS", "Mapbox GL"],
    // TODO: add the live and case study URLs.
    links: [{ label: "Live" }, { label: "Case study" }],
  },
  {
    id: "cite-module-tracker",
    title: "CITE Module Tracker",
    meta: "faculty tool · web app",
    description:
      "Logs faculty weekly modules and topics, and emails faculty when an update is overdue.",
    stack: ["Next.js", "NestJS", "TypeORM", "PostgreSQL"],
    // TODO: add a repo or live URL if it can be shared.
    links: [],
  },
  {
    id: "clinic-management-system",
    title: "Clinic Management System",
    meta: "healthcare · full-stack",
    description:
      "Patients book appointments online and staff manage electronic health records in one place, cutting wait times and paperwork.",
    stack: ["React", "Node.js", "Express.js", "Material UI", "Bun.js", "MySQL", "Tailwind CSS"],
    links: [
      { label: "Live", href: "https://integrated-clinic-management-system.vercel.app/cms" },
      { label: "GitHub", href: "https://github.com/alfrcezekiel/Integrated-Clinic-Management-System" },
    ],
    image: clinicScreenshot,
  },
  {
    id: "weit-shop",
    title: "WeIT: Online IT Essential Shop",
    meta: "e-commerce · full-stack",
    description:
      "E-commerce shop for computer parts and IT essentials, with product browsing, a shopping cart and online checkout.",
    stack: ["Node.js", "Express.js", "EJS", "Bootstrap", "MySQL"],
    links: [{ label: "GitHub", href: "https://github.com/alfrcezekiel/WeIT" }],
    image: weitScreenshot,
  },
];

export const experience: ExperienceEntry[] = [
  {
    id: "faculty",
    hash: "e41a7c2",
    date: "Jul – Nov 2026",
    title: "Faculty",
    org: "PHINMA University of Iloilo",
    description: "Taught networking and database fundamentals.",
    kind: "work",
  },
  {
    id: "bsit",
    hash: "9c03f5d",
    date: "2022 – 2026",
    title: "BS Information Technology",
    org: "PHINMA University of Iloilo",
    kind: "education",
  },
  {
    id: "prime-energy",
    hash: "b7d2e90",
    date: "Dec 2025 – Mar 2026",
    title: "Software Developer Intern",
    org: "Prime Energy Solar · remote, US client",
    description:
      "Shipped a production PHP/jQuery/AJAX web app. Ran Git code reviews and pull requests on GitHub.",
    kind: "work",
  },
  {
    id: "student-assistant",
    hash: "3f8a61b",
    date: "Jan 2023 – Dec 2025",
    title: "Student Assistant",
    org: "PHINMA UI Marketing Department",
    description: "Verified high volumes of student records before enrollment.",
    kind: "work",
  },
];

export const certificates: Certificate[] = [
  { id: "prime-energy-internship", kind: "certificate", title: "Certificate of Completion", issuer: "Prime Energy Solar Internship", date: "Mar 2026" },
  { id: "wadhwani-basic", kind: "certificate", title: "Certificate of Completion — Basic", issuer: "Wadhwani Foundation", date: "Apr 2026" },
  { id: "citedelia-programming", kind: "award", title: "CITEDELIA: Programming", rank: "2nd Runner-Up", date: "Sep 2025" },
  { id: "cite-week-web-design", kind: "award", title: "CITE WEEK: Web Design", rank: "1st Runner-Up", date: "Sep 2024" },
  { id: "binary-blitz", kind: "award", title: "Binary Blitz: IT Majors Unleashed", date: "Mar 2024" },
];

export const interests: string[] = [
  "Local culture & tourism",
  "Linux customization",
  "Open-source tools",
  "AI coding agents",
  "Mentoring (F1 StackMind)",
  "Photography",
];

/** Command-style labels for each numbered section heading. */
export const sectionCommands = {
  stack: { index: "01", command: "npm ls --depth=0", title: "Tech stack" },
  projects: { index: "02", command: "ls ~/projects", title: "Projects" },
  experience: { index: "03", command: "git log --oneline", title: "Experience" },
  skills: { index: "04", command: "ls ~/skills", title: "Tools & skills" },
  certificates: { index: "05", command: "ls ~/certificates", title: "Certificates & awards" },
  interests: { index: "06", command: "cat interests.txt", title: "Interests" },
  contact: { index: "07", command: "./contact.sh", title: "Contact" },
} as const;
