---
name: code-audit
description: Security and standards review of the recent changes in this portfolio — exposed API keys, tokens, passwords, database URLs and other credentials, private data (phone number, references, GPS), unsafe client exposure, plus the project's standards. Use when the user types /code-audit, asks to check the changes for secrets or leaks, or before any commit or deploy.
---

# /code-audit — check recent changes before they leave this machine

Read-only: report findings, don't fix anything unless the user then asks. Never print a secret in full;
quote at most its first 4 characters and the file:line.

## 1. Pick the scope

- Default: everything not yet committed (staged, unstaged and untracked).
- `/code-audit <ref>` (e.g. `main`, `HEAD~3`): everything changed since that ref, committed or not.
- Also list what is about to be pushed if a branch has commits not on its remote:
  `git log --oneline @{u}..` (ignore the error when there is no upstream).

## 2. Run the scanner

```bash
.claude/skills/code-audit/scan.sh            # uncommitted work
.claude/skills/code-audit/scan.sh main       # since main
```

It greps the changed files for private key blocks; GitHub, AWS, Google, Stripe, Slack, OpenAI/Anthropic
tokens; JWTs (e.g. Supabase service role); database URLs with passwords; `password = "…"`-style
assignments; secret-looking `VITE_` variables (Vite ships every `VITE_` variable to the browser); phone
numbers; GPS coordinate pairs; env files in the tree and ignored paths that git tracks. Exit 0 = clean.

The scanner is a first pass. Treat each FLAG as a lead: open the line and decide whether it is real.

## 3. Read the diff yourself

`git diff <scope>` plus the untracked files. Look for what a regex misses:

- **Credentials**: tokens or keys in code, comments, test fixtures, docs, screenshots' file names, logs,
  `console.log` of env vars or request headers, secrets passed in URLs or query strings.
- **Client exposure**: anything under `src/` runs in the visitor's browser and ends up in `dist/`. Secrets
  belong only in `api/` functions, read from `process.env`, and never returned in a response. Check that
  error messages from `api/` don't echo tokens or upstream bodies.
- **Databases**: connection strings, credentials, dumps (`*.sql`), seed files with real users.
- **Private data** (this site's rules): no phone number, no references, no personal email other than the
  public contact one, no raw Strava export or GPS points (`public/data/runs.json` must hold only shape paths
  — `"path": "M…"` strings — no lat/lon), no data from the Prime Energy internship system.
- **Config**: `.gitignore` still covers `.env*` (except `.env.example`), `*.local`, `strava-export/`,
  `export_*.zip`; `.env.example` has empty values only; no new `VITE_` secret.
- **Dependencies**: new packages in `package.json` are well known and needed; run `npm audit --omit=dev`
  and report high/critical issues only.
- **Standards** from `CLAUDE.md`: TypeScript strict with no `any` escape hatches, accessible markup (labels,
  focus, `aria-*`), reduced-motion respected, no external `<script>` or iframe added without reason,
  `target="_blank"` links have `rel="noopener noreferrer"`.

## 4. Report

One table, most severe first:

| Severity | Where | What | Fix |
|---|---|---|---|
| **Block** — must fix before commit | `file:line` | e.g. GitHub token in source (`ghp_…`) | move to Vercel env var, **revoke the token** |
| **Warn** — should fix | | | |
| **Note** — standard / style | | | |

Then one line on what was scanned (scope, file count) and what was not checked. If a real credential was
committed or pushed at any point, say plainly that deleting it is not enough: it must be revoked/rotated at
the provider and purged from history (`git filter-repo`), and ask before doing anything to history.

If nothing is found: "Clean — N files scanned since <scope>", plus any notes.
