/**
 * All site content lives here. Components only read from this file.
 * Search for "TODO" to find placeholders that still need real values.
 */
import clinicScreenshot from "@/assets/projects/clinic-management-system.png";
import weitScreenshot from "@/assets/projects/weit.png";
import covidMonitorScreenshot from "@/assets/projects/covid-monitor.webp";
import hotelReservationScreenshot from "@/assets/projects/hotel-reservation.webp";
import hotelVacationScreenshot from "@/assets/projects/hotel-vacation-rentals.webp";
import lingawScreenshot from "@/assets/projects/lingaw-music-fest.webp";
import travelEaseScreenshot from "@/assets/projects/travel-ease-web.webp";
import lakatIloiloScreenshot from "@/assets/projects/lakat-iloilo.webp";
import primeEnergyScreenshot from "@/assets/projects/prime-energy-help-center.webp";
import {
  siBootstrap,
  siCloudflare,
  siDocker,
  siEjs,
  siExpress,
  siGit,
  siGithub,
  siGithubactions,
  siGitlab,
  siHostinger,
  siHtml5,
  siJavascript,
  siJira,
  siJquery,
  siMysql,
  siNestjs,
  siNextdotjs,
  siNodedotjs,
  siPhp,
  siPostgresql,
  siPostman,
  siPython,
  siRailway,
  siReact,
  siSupabase,
  siTailwindcss,
  siTypeorm,
  siTypescript,
  siVercel,
} from "simple-icons";
import {
  apidogLogo,
  bunLogo,
  cicdLogo,
  devinLogo,
  intellijLogo,
  javaLogo,
  microsoftLogo,
  pycharmLogo,
  sqlLogo,
  vscodeLogo,
} from "@/data/logos";

/* ---------------------------------------------------------------- types */

export type SectionId =
  | "about"
  | "stack"
  | "projects"
  | "experience"
  | "skills"
  | "certificates"
  | "interests"
  | "activity"
  | "music"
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

export type StackCategory = "language" | "framework" | "database" | "devops" | "tool" | "ide";

/** A single-color 24x24 logo (shape of simple-icons' SimpleIcon). */
export interface Logo {
  title: string;
  /** Brand color without "#" (used by single-color logos). */
  hex: string;
  /** SVG path data for single-color logos. */
  path: string;
  /** Defaults to "0 0 24 24" (simple-icons). */
  viewBox?: string;
  /**
   * Full-color logo: the SVG's inner markup, used instead of `path`. Static,
   * trusted markup only; its ids are made unique per instance when rendered.
   * (Not named `svg`: simple-icons objects already have an `svg` field.)
   */
  fullColorSvg?: string;
}


export interface StackItem {
  name: string;
  category: StackCategory;
  /** Shown in the tech stack marquee and grid. */
  logo: Logo;
  /** Package name printed by the fake `npm install` log. */
  pkg: string;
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

export type ProjectType = "personal" | "academic" | "internship";

export interface Project {
  id: string;
  title: string;
  /** Short genre line above the title, e.g. "e-commerce · full-stack". */
  genre: string;
  /** Who it was built for. Leave undefined to hide the label. */
  type?: ProjectType;
  description: string;
  stack: string[];
  links: ProjectLink[];
  /** Leave undefined to show the screenshot placeholder. */
  image?: string;
  /** "contain" shows the whole image (small or portrait screenshots); default "cover". */
  imageFit?: "cover" | "contain";
}

export interface ExperienceEntry {
  id: string;
  /** Fake short commit hash for the git-log look. */
  hash: string;
  date: string;
  title: string;
  org: string;
  description?: string;
  kind: "work" | "education" | "internship";
}

export interface Certificate {
  id: string;
  kind: "certificate" | "award";
  title: string;
  issuer?: string;
  rank?: string;
  date: string;
  /** Link to the certificate file (omit when there is none). */
  href?: string;
}

/* -------------------------------------------------------------- content */

export const site = {
  url: "https://aelfricezekielamor.vercel.app",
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
  { id: "interests", label: "interests" },
  { id: "activity", label: "activity" },
  { id: "music", label: "music" },
  { id: "contact", label: "contact" },
];

export const profile: Profile = {
  name: "Aelfric Ezekiel Amor",
  nickname: "Fric",
  headline: "Full-stack Developer",
  location: "Iloilo City, Philippines",
  locationShort: "Iloilo City, PH",
  status: "Open to junior / full-stack roles",
  intro:
    "Full-Stack Developer from Iloilo City, Philippines. I build scalable web apps and static websites that meets real business needs, and I'm looking to grow through real-world projects.",
  roles: ["IT Instructor", "Software Developer", "Full Stack Developer", "UI/UX Designer"],
  heroStack: ["React", "TypeScript", "Node.js", "JavaScript", "Supabase", "PostgreSQL", "MySQL"],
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
  { id: "framework", label: "Frameworks & Libraries", logLabel: "framework/library" },
  { id: "database", label: "Database", logLabel: "database" },
  { id: "devops", label: "DevOps & Deployment", logLabel: "devops" },
  { id: "tool", label: "Tools", logLabel: "tool" },
  { id: "ide", label: "IDEs", logLabel: "ide" },
];

export const stack: StackItem[] = [
  // Languages
  { name: "TypeScript", category: "language", logo: siTypescript, pkg: "typescript" },
  { name: "JavaScript", category: "language", logo: siJavascript, pkg: "javascript" },
  { name: "HTML/CSS", category: "language", logo: siHtml5, pkg: "html-css" },
  { name: "PHP", category: "language", logo: siPhp, pkg: "php" },
  { name: "Python", category: "language", logo: siPython, pkg: "python" },
  { name: "Java", category: "language", logo: javaLogo, pkg: "java" },
  { name: "SQL", category: "language", logo: sqlLogo, pkg: "sql" },
  // Frameworks & libraries
  { name: "Next.js", category: "framework", logo: siNextdotjs, pkg: "next" },
  { name: "React.js", category: "framework", logo: siReact, pkg: "react" },
  { name: "NestJS", category: "framework", logo: siNestjs, pkg: "@nestjs/core" },
  { name: "Express.js", category: "framework", logo: siExpress, pkg: "express" },
  { name: "Tailwind CSS", category: "framework", logo: siTailwindcss, pkg: "tailwindcss" },
  { name: "Bootstrap", category: "framework", logo: siBootstrap, pkg: "bootstrap" },
  { name: "jQuery + AJAX", category: "framework", logo: siJquery, pkg: "jquery" },
  { name: "EJS", category: "framework", logo: siEjs, pkg: "ejs" },
  { name: "TypeORM", category: "framework", logo: siTypeorm, pkg: "typeorm" },
  // Database
  { name: "PostgreSQL", category: "database", logo: siPostgresql, pkg: "pg" },
  { name: "MySQL", category: "database", logo: siMysql, pkg: "mysql2" },
  // DevOps & deployment
  { name: "Vercel", category: "devops", logo: siVercel, pkg: "vercel" },
  { name: "Cloudflare", category: "devops", logo: siCloudflare, pkg: "wrangler" },
  { name: "Railway", category: "devops", logo: siRailway, pkg: "@railway/cli" },
  { name: "Supabase", category: "devops", logo: siSupabase, pkg: "supabase" },
  { name: "Docker", category: "devops", logo: siDocker, pkg: "docker" },
  { name: "GitHub Actions", category: "devops", logo: siGithubactions, pkg: "@actions/core" },
  { name: "CI/CD Pipelines", category: "devops", logo: cicdLogo, pkg: "ci-cd-pipelines" },
  { name: "Hostinger", category: "devops", logo: siHostinger, pkg: "hostinger" },
  // Tools
  { name: "Apidog", category: "tool", logo: apidogLogo, pkg: "apidog-cli" },
  { name: "Bun.js", category: "tool", logo: bunLogo, pkg: "bun" },
  { name: "Git", category: "tool", logo: siGit, pkg: "git" },
  { name: "GitHub", category: "tool", logo: siGithub, pkg: "@octokit/rest" },
  { name: "GitLab", category: "tool", logo: siGitlab, pkg: "@gitbeaker/rest" },
  { name: "Jira", category: "tool", logo: siJira, pkg: "jira.js" },
  { name: "Node.js", category: "tool", logo: siNodedotjs, pkg: "node" },
  { name: "Postman", category: "tool", logo: siPostman, pkg: "postman" },
  { name: "Microsoft Office (Word, Excel)", category: "tool", logo: microsoftLogo, pkg: "ms-office" },
  // IDEs
  { name: "VS Code", category: "ide", logo: vscodeLogo, pkg: "vscode" },
  { name: "IntelliJ IDEA", category: "ide", logo: intellijLogo, pkg: "intellij-idea" },
  { name: "PyCharm", category: "ide", logo: pycharmLogo, pkg: "pycharm" },
  { name: "Devin Desktop", category: "ide", logo: devinLogo, pkg: "devin-desktop" },
];

export const skills: SkillGroup[] = [
  {
    id: "ai",
    title: "AI & Automation",
    dir: "ai-automation/",
    items: ["AI-assisted development", "Claude", "Claude Code", "Gemini", "ChatGPT"],
  },
  {
    id: "web-security",
    title: "Web Security",
    dir: "web-security/",
    items: [
      "Static Application Security Testing (SAST)",
      "Dynamic Application Security Testing (DAST)",
      "Interactive Application Security Testing (IAST)",
      "Secrets Scanning",
      "Container & Infrastructure-as-Code (IaC) Scanning",
      "SQL Injection",
      "XSS",
      "CSRF",
    ],
  },
  {
    id: "code-testing",
    title: "Code Testing",
    dir: "code-testing/",
    items: [
      "Static Code Analysis & Linting",
      "Unit Testing",
      "Integration Testing",
      "End-to-End (E2E) Testing",
      "System Testing",
      "Regression Testing",
      "Performance & Load Testing",
      "Manual Code Review",
    ],
  },
  {
    id: "soft",
    title: "Soft Skills",
    dir: "soft-skills/",
    items: ["Communication", "Collaboration", "Problem Solving", "Teamwork", "Decision Making"],
  },
];

export const projects: Project[] = [
  {
    id: "lakat-iloilo",
    title: "Lakat Iloilo",
    genre: "geo-tourism · web app",
    type: "personal",
    description:
      "Geo-tourism discovery platform for Iloilo Province and City: mountains, landmarks, food and hotels on interactive maps.",
    stack: ["Next.js", "NestJS", "Supabase", "PostGIS", "Mapbox GL"],
    links: [
      { label: "Live", href: "https://www.lakatiloilo.com" },
      { label: "GitHub", href: "https://github.com/alfrcezekiel/lakatiloilo" },
    ],
    image: lakatIloiloScreenshot,
  },
  {
    id: "prime-energy-help-center",
    title: "Prime Energy Help Center",
    genre: "content management · web app",
    type: "internship",
    description:
      "Content management web app with dynamic categories, PDF and video uploads, and a public user portal. Deployed and maintained in production for a remote US client.",
    stack: ["PHP", "jQuery", "AJAX", "MySQL"],
    // No code link: the repository is not shared.
    links: [],
    image: primeEnergyScreenshot,
  },
  {
    id: "clinic-management-system",
    title: "Clinic Management System",
    genre: "healthcare · full-stack",
    type: "academic",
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
    genre: "e-commerce · full-stack",
    type: "academic",
    description:
      "E-commerce shop for computer parts and IT essentials, with product browsing, a shopping cart and online checkout.",
    stack: ["Node.js", "Express.js", "EJS", "Bootstrap", "MySQL"],
    links: [{ label: "GitHub", href: "https://github.com/alfrcezekiel/WeIT" }],
    image: weitScreenshot,
  },
  {
    id: "hotel-vacation-rentals",
    title: "Hotel and Vacation Rentals System",
    genre: "hospitality · desktop app",
    type: "academic",
    description:
      "Java Swing desktop app for booking hotels and vacation rentals: browse stays, view details, manage reservations, and handle check-in, check-out and payment.",
    stack: ["Java", "Java Swing", "MySQL"],
    links: [{ label: "GitHub", href: "https://github.com/alfrcezekiel/Hotel-and-Vacation-Rentals-System" }],
    image: hotelVacationScreenshot,
    imageFit: "contain",
  },
  {
    id: "lingaw-music-fest",
    title: "Lingaw Music Fest E-Commerce",
    genre: "events · website",
    type: "academic",
    description:
      "Website for Lingaw Music Fest with event schedules, ticket purchase and seat selection, featuring top Filipino artists.",
    stack: ["HTML", "CSS"],
    links: [{ label: "GitHub", href: "https://github.com/alfrcezekiel/E-Commerce-Events" }],
    image: lingawScreenshot,
  },
  {
    id: "covid-monitor",
    title: "Covid Monitor",
    genre: "healthcare · desktop app",
    type: "academic",
    description:
      "Java Swing app for registering patients and tracking symptoms, classifying the type and severity of illness to help monitor COVID-19 cases.",
    stack: ["Java", "Java Swing"],
    links: [{ label: "GitHub", href: "https://github.com/alfrcezekiel/CovidMonitor" }],
    image: covidMonitorScreenshot,
    imageFit: "contain",
  },
  {
    id: "travel-ease-web",
    title: "Travel Ease Web",
    genre: "travel · e-commerce",
    type: "academic",
    description:
      "Travel agency site where users search, compare and book hotels and flights in one place.",
    stack: ["PHP", "MySQL", "JavaScript", "Bootstrap", "HTML", "CSS"],
    links: [{ label: "GitHub", href: "https://github.com/alfrcezekiel/TravelEaseWeb" }],
    image: travelEaseScreenshot,
  },
  {
    id: "hotel-reservation",
    title: "Hotel Reservation",
    genre: "hospitality · e-commerce",
    type: "academic",
    description:
      "Hotel booking site for comparing hotels and rates, managing bookings, and handling check-in and check-out.",
    stack: ["PHP", "MySQL", "JavaScript", "Bootstrap", "HTML", "CSS"],
    links: [{ label: "GitHub", href: "https://github.com/alfrcezekiel/Hotel-Reservation" }],
    image: hotelReservationScreenshot,
  },
];

export const experience: ExperienceEntry[] = [
  {
    id: "faculty",
    hash: "e41a7c2",
    date: "Jul – Nov 2026",
    title: "IT Instructor",
    org: "PHINMA University of Iloilo",
    description:
      "Taught networking fundamentals, enabling students to understand end devices, network protocols, routing, IPv4 addressing, and the fundamental principles of Internet communication. Delivered database fundamentals instruction, developing students’ analytical and problem-solving skills in data management, database security, and protecting information in online environments.",
    kind: "work",
  },
  {
    id: "prime-energy",
    hash: "b7d2e90",
    date: "Dec 2025 – Mar 2026",
    title: "Software Developer Intern",
    org: "Prime Energy Solar · remote, US client",
    description:
      "Shipped a production-grade standalone web application using PHP, jQuery, and AJAX, improving internal content management workflows for a remote US-based client. Built and maintained the application's backend and frontend, ensuring seamless integration and optimal performance.",
    kind: "internship",
  },
  {
    id: "student-assistant",
    hash: "3f8a61b",
    date: "Jan 2023 – Dec 2025",
    title: "Student Assistant",
    org: "PHINMA UI Marketing Department",
    description:
      "Verified and validated personal information for incoming student records, identifying discrepancies and ensuring data completeness and accuracy before entry into the enrollment system—processing high volumes with strict timelines.",
    kind: "work",
  },
];

export const certificates: Certificate[] = [
  { id: "prime-energy-internship", kind: "certificate", title: "Certificate of Completion", issuer: "Prime Energy Solar Internship", date: "Mar 2026",
    href: "https://drive.google.com/file/d/1Y8u7KBw8CL1U2ky4Dq2EHoQgPP3e-afR/view?usp=sharing" },
  { id: "wadhwani-basic", kind: "certificate", title: "Certificate of Completion — Basic", issuer: "Wadhwani Foundation", date: "Apr 2026",
    href: "https://drive.google.com/file/d/1cuUfO6fdg7lxmys0QpKq2zTLXg6YUOqW/view?usp=sharing" },
  { id: "citedelia-programming", kind: "award", title: "CITEDELIA: Programming", rank: "2nd Runner-Up", date: "Sep 2025" },
  { id: "cite-week-web-design", kind: "award", title: "CITE WEEK: Web Design", rank: "1st Runner-Up", date: "Sep 2024",
    href: "https://drive.google.com/file/d/1203ro5Las6t2XtpPyyarnsbl4GdWpdFM/view?usp=sharing" },
  { id: "binary-blitz", kind: "award", title: "Binary Blitz: IT Majors Unleashed", date: "Mar 2024",
    href: "https://drive.google.com/file/d/1jpRzOwCWeZS2V49iZNfjzNA43F07TZ9l/view?usp=sharing" },
];

export const interests: string[] = [
  "Web Applications",
  "Static Websites",
  "Linux Distributions",
  "AI Coding Agents",
  "Networking",
  "Running",
  "Hiking",
  "Photography",
];

/** Command-style labels for each numbered section heading. */
export const sectionCommands = {
  stack: { index: "01", command: "npm ls --depth=0", title: "Tech Stack" },
  projects: { index: "02", command: "ls ~/projects", title: "Projects" },
  experience: { index: "03", command: "git log --oneline", title: "Experience" },
  skills: { index: "04", command: "ls ~/skills", title: "Skills" },
  certificates: { index: "05", command: "ls ~/certificates", title: "Certificates & awards" },
  interests: { index: "06", command: "cat interests.txt", title: "Interests" },
  activity: { index: "07", command: "./activity.sh --live", title: "Live activity" },
  music: { index: "08", command: "spotify --me", title: "Music Taste" },
  contact: { index: "09", command: "./contact.sh", title: "Contact" },
} as const;
