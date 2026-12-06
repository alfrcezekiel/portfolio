---
name: refactor
description: Modify or update something that already exists in this portfolio — a spec, a feature, a function or hook, a component, its responsive layout, or its tests — and record every change in a refactor table. Use when the user types /refactor, or asks to rework, restructure, clean up, rename, update or change the behaviour or layout of existing code or an existing spec.
---

# /refactor — change what exists, and say exactly what changed

Use this for changes to **existing** things. A brand-new feature goes through `/to-spec` instead.

Usage: `/refactor <target> [what to change]`, where target is one of:

| Target | Examples |
|---|---|
| `spec` | `/refactor spec 003 drop the Strava widget` (edits `docs/specs/003-*.md`) |
| `feature` | `/refactor feature activity cards` |
| `function` | `/refactor function useActiveSection` · `/refactor function api/github.ts` |
| `component` | `/refactor component ProjectCard` |
| `responsive` | `/refactor responsive hero on phones` |
| `tests` | `/refactor tests scroll helpers` |

If the target or the goal is unclear, ask one short question; otherwise go.

## 1. Understand before touching

1. Read `CLAUDE.md` ("Spec, safety and standards").
2. Read the target and **everything that uses it**: `grep -rn "<name>" src api scripts` for imports, props,
   data fields and CSS classes. List the callers; a refactor must not break one silently.
3. Find the spec it came from (`docs/specs/`, `docs/tickets/`) if there is one.
4. Write down the current behaviour that must stay the same (the contract): props/arguments, return values,
   ids and anchors the palette and nav jump to, keyboard paths, aria labels, reduced-motion behaviour.

## 2. Plan, and show the plan when it matters

Fill in the **planned** refactor table (section 5) before editing. Show it to the user and wait for a yes
only when the change alters behaviour visitors would notice, renames or removes something other code uses,
touches more than ~5 files, or changes a spec. Pure internal clean-ups can go ahead.

## 3. Make the change by target

- **spec** — edit the spec file in place: update *Design*, *Acceptance criteria* and *Decisions*, set
  `Status:` back to `draft` if scope changed, and add a dated line under a `## Changelog` heading. If code
  already implements it, list the follow-up work as tickets (`/tickets`), don't build it here.
- **feature / component** — keep the public surface (props, exported names, DOM ids, `data-reveal`,
  `data-focus-target`) unless changing it is the point; then update every caller in the same change.
  Content stays in `src/data/`; tokens stay in `src/index.css`.
- **function / hook / api** — same inputs and outputs unless the change is the point. Types stay strict (no
  `any`). For `api/` functions: secrets only from `process.env`, never echoed in responses or errors, cache
  header unchanged unless intended.
- **responsive** — mobile first. Check at 375, 768, 1024 and 1440px, light and dark. Touch targets ≥ 44px,
  no horizontal scroll, text doesn't overflow, the mobile drawer and palette still work.
- **tests** — this project has no test runner yet. If tests are asked for, propose Vitest (+ Testing
  Library for components) and add it only after the user agrees. With a runner present, update tests to
  match the new behaviour, never delete a failing test to make the suite pass, and add one test per
  behaviour the refactor protects.

Small steps: one concern per edit, and keep the app building between steps.

## 4. Verify

- `npm run lint`, `npm run typecheck`, `npm run build` (and tests, if a runner exists).
- Browser: the changed area at phone and desktop width, light and dark; the palette jump, side nav and
  reveal animation into that section still work; reduced motion still respected.
- `/code-audit` on the result.
- Report honestly what you could not check.

Never `git add`, commit or push unless the user says so in the conversation.

## 5. The refactor table

Every refactor ends with this table, shown to the user **and** appended to `docs/refactors/README.md`
under a dated heading (`## YYYY-MM-DD · <short title>`), newest at the bottom.

| # | Target | File(s) | Before | After | Why | Behaviour change | Verified |
|---|---|---|---|---|---|---|---|
| 1 | component | `src/components/sections/Projects.tsx` | 2-column grid | 3 columns from 1024px | denser layout | Yes — layout only | lint · build · browser 375/1440 light+dark |
| 2 | function | `src/hooks/useActiveSection.ts` | IntersectionObserver band | per-frame reading line | nav lagged scrolling up | No — same return value | browser scroll test |

Column rules:

- **Target**: spec · feature · function · component · responsive · tests · style · data.
- **File(s)**: paths, with the component or function name if the file holds several.
- **Before / After**: concrete and short (values, layout, signature), not "improved".
- **Behaviour change**: `No` for a pure refactor; otherwise `Yes —` plus what a visitor or caller sees.
- **Verified**: what was actually run or looked at; write `not checked: …` for anything skipped.

Below the table add: callers updated, follow-ups (or "none"), and the `/code-audit` result.
