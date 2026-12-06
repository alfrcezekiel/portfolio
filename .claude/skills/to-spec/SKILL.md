---
name: to-spec
description: Turn a feature request, bug report or idea for this portfolio into a written spec in docs/specs/ before any code is written. Use when the user types /to-spec, or asks to spec, plan or scope a change to the site.
---

# /to-spec — write the spec first

Turn the request into one spec file. Do not write or change any code in this skill.

## Steps

1. **Read before writing.** Read `CLAUDE.md` (especially "Spec, safety and standards") and the code the
   request touches: the section component in `src/components/sections/`, its data in `src/data/portfolio.ts`
   or `src/data/live.ts`, and any `api/` function involved. Note what exists today.
2. **Ask only what blocks the spec.** If a decision is genuinely the user's (content, wording, which option),
   ask it in one short question. Otherwise choose the sensible default and record it under *Decisions*.
3. **Number it.** Find the highest `docs/specs/NNN-*.md` and use the next number, zero-padded to 3 digits.
   Slug: 2–5 lowercase words joined by hyphens.
4. **Write `docs/specs/NNN-slug.md`** with the template below. Keep it short and concrete: file paths,
   component names, exact copy. No vague goals.
5. **Add a line to `docs/specs/README.md`** (`- [NNN Title](NNN-slug.md) — status`).
6. **Finish** by telling the user the file path, the acceptance criteria in one or two lines, and that
   `/tickets NNN` will split it into tickets. Do not start building.

## Template

```markdown
# NNN · Title

Status: draft | approved | done
Date: YYYY-MM-DD

## Problem
What is wrong or missing, for whom (a visitor, a recruiter, the owner), in two or three sentences.

## Scope
- In: …
- Out: …

## Design
Where it lives (section, component, data file), what it looks like on desktop and on a phone, in light and
dark themes, and how it behaves (states: loading, empty, error).

## Data and security
- New data and where it comes from.
- Secrets: none, or which server-only env var (never a VITE_ variable, never in src/).
- Private data check: no phone number, no references, no raw GPS, no other people's data.

## Accessibility and motion
Keyboard path, focus, labels, 44px touch targets, contrast, prefers-reduced-motion behaviour.

## Acceptance criteria
- [ ] Observable result 1
- [ ] Observable result 2
- [ ] `npm run lint`, `npm run typecheck` and `npm run build` pass
- [ ] `/code-audit` is clean

## Decisions
- Choice made, and why.

## Open questions
- Only if any remain.
```
