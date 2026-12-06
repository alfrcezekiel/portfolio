---
name: tickets
description: Split a spec (docs/specs/NNN-*.md) or a described piece of work into small build tickets in docs/tickets/, and keep their status current while implementing. Use when the user types /tickets, asks to break work into tickets or tasks, or when building/implementing a spec'd change.
---

# /tickets — plan the build as tickets, then track it

## Making tickets (`/tickets NNN` or `/tickets <description>`)

1. Read the spec `docs/specs/NNN-*.md`. If there is none and the work is more than a small fix, suggest
   `/to-spec` first; for a small fix, make the tickets straight from the description.
2. Split the work into tickets that are each **one reviewable change**: one component, one data change, one
   API function, one style pass. A ticket should take under an hour and touch few files. Order them so each
   builds on the last; put risky or unknown parts first.
3. Number tickets `NNN-1`, `NNN-2`… after the spec (or `T-<next free number>` with no spec).
4. Write each to `docs/tickets/<id>-<slug>.md` with the template below, and list them in
   `docs/tickets/README.md` under the spec's heading (`- [ ] [<id> Title](<file>) — todo`).
5. Tell the user the list (id, title, one line each) and stop. Building starts when they say so.

## Building from tickets

- Work one ticket at a time. Set its `Status:` to `in progress` before editing code and tick its line in
  `docs/tickets/README.md` when done.
- Follow "Spec, safety and standards" in `CLAUDE.md`.
- At the end of each ticket: run `npm run lint`, `npm run typecheck`, `npm run build`, check the change in
  the browser (desktop and phone width, light and dark), then run `/code-audit`. Record the results in the
  ticket's *Done* section, honestly: say what was not checked.
- **Never** `git add`, commit or push unless the user says so in this conversation. When they do, one
  ticket = one small commit, message `type(scope): summary (<id>)`.
- If a ticket turns out wrong or too big, split or rewrite it and tell the user; don't silently widen it.

## Template

```markdown
# <id> · Title

Spec: [NNN](../specs/NNN-slug.md)   Status: todo | in progress | done | dropped

## Change
What to do, with file paths.

## Acceptance
- [ ] …

## Checks
- [ ] lint · typecheck · build
- [ ] browser: desktop + phone, light + dark, reduced motion
- [ ] /code-audit clean

## Done
(filled in when finished: what changed, what was verified, anything left)
```
