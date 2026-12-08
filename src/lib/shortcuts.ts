import type { SectionId } from "@/data/portfolio";

/** Two-key "g then x" jumps. Shown as hints in the palette's NAVIGATE group. */
export const goShortcuts: Partial<Record<SectionId, string>> = {
  about: "a",
  stack: "s",
  projects: "p",
  experience: "e",
  skills: "k",
  certificates: "c",
  interests: "i",
  activity: "l",
  music: "m",
};
