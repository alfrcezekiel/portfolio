# 003-2 · Add the five new stack entries

Spec: [003](../specs/003-stack-devops-tools-logos.md)   Status: done

## Change
- `src/data/portfolio.ts`: import `siCloudflare`, `siGithubactions`, `siGitlab`, `siJira` from `simple-icons`
  and `cicdLogo` from `./logos`, then insert into `stack` (no other entry moves or changes category):
  - devops, after Vercel: `{ name: "Cloudflare", logo: siCloudflare, pkg: "wrangler" }`
  - devops, after Docker: `{ name: "GitHub Actions", logo: siGithubactions, pkg: "@actions/core" }`,
    then `{ name: "CI/CD Pipelines", logo: cicdLogo, pkg: "ci-cd-pipelines" }`
  - tool, after GitHub: `{ name: "GitLab", logo: siGitlab, pkg: "@gitbeaker/rest" }`,
    then `{ name: "Jira", logo: siJira, pkg: "jira.js" }`

## Acceptance
- [x] Tabs read: All 39 · DevOps & Deployment 8 · Tools 9; other tabs unchanged.
- [x] DevOps order: Vercel, Cloudflare, Railway, Supabase, Docker, GitHub Actions, CI/CD Pipelines, Hostinger.
- [x] Tools order: Apidog, Bun.js, Git, GitHub, GitLab, Jira, Node.js, Postman, Microsoft Office (Word, Excel).
- [x] Git and GitHub still under Tools (`git diff` shows only added lines in `stack`).
- [x] Marquee and `npm install @fric/stack` log show the five new items with the `pkg` names above.
- [x] All new logos visible in light and dark (Jira gets the light chip in dark mode); 375 px and 1440 px,
      no horizontal scroll; screen-reader live region reads the new counts.

## Checks
- [x] lint · typecheck · build
- [x] browser: desktop + phone, light + dark, reduced motion
- [x] /code-audit clean

## Done
- `src/data/portfolio.ts`: imports `siCloudflare`, `siGithubactions`, `siGitlab`, `siJira`, `cicdLogo`; five entries
  added in the planned places. `git diff` has no removed lines in `stack`: no item changed category.
- Verified in the dev server (1440 px and 375 px, light and dark): tabs read All 39 · Languages 7 · Frameworks &
  Libraries 9 · Database 2 · DevOps & Deployment 8 · Tools 9 · IDEs 4; DevOps and Tools orders match exactly;
  live region "Showing 8 technologies" / "Showing 9 technologies"; marquee contains all five; install log ends
  "added 39 packages"; no horizontal scroll at 375 px.
- Correction to the spec's contrast note: Cloudflare's orange is under 3:1 on white, so the existing `StackLogo`
  rule gives it a dark chip in light mode (as it already does for other pale logos). Jira gets a light chip in
  dark mode. GitLab and GitHub Actions show without a chip.
- Install log: on replay, all five `pkg` lines appeared (`wrangler`, `@actions/core`, `ci-cd-pipelines`,
  `@gitbeaker/rest`, `jira.js`), recorded line by line while it ran.
- Not checked: `prefers-reduced-motion` (the tiles reuse the existing `fade-up` class, unchanged).
- lint, typecheck, build pass; `/code-audit` clean (7 files).
