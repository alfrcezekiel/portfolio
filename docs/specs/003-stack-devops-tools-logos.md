# 003 · Add Cloudflare, GitHub Actions, CI/CD, GitLab and Jira to the tech stack

Status: done
Date: 2026-12-08

## Problem
The Tech Stack section (01) doesn't show tools the owner now uses: Cloudflare (the site runs on Cloudflare
Workers since spec 002), GitHub Actions and CI/CD pipelines for deployment, and GitLab and Jira for day-to-day
work. A recruiter scanning the stack misses that DevOps experience.

## Scope
- In:
  - Three new items in **DevOps & Deployment**: Cloudflare, GitHub Actions, CI/CD Pipelines.
  - Two new items in **Tools**: GitLab, Jira.
  - One new hand-drawn logo, `cicdLogo`, in `src/data/logos.ts` (no brand exists for "CI/CD").
- Out:
  - **Moving any existing item to another category.** Git and GitHub stay in Tools; Vercel, Railway, Supabase,
    Docker and Hostinger stay in DevOps & Deployment.
  - New categories, the hero terminal's `ls ./stack` chips (`heroStack`), and any component or style change.

## Design
- **Data only**, in `src/data/portfolio.ts` → `stack` (the marquee, the install log, the filter tabs and their
  counts and the grid all read from this array, so no component changes):

  | Category | Insert after | `name` | `logo` | `pkg` (install log) |
  |---|---|---|---|---|
  | devops | Vercel | `Cloudflare` | `siCloudflare` (#F38020) | `wrangler` |
  | devops | Docker | `GitHub Actions` | `siGithubactions` (#2088FF) | `@actions/core` |
  | devops | GitHub Actions | `CI/CD Pipelines` | `cicdLogo` | `ci-cd-pipelines` |
  | tool | GitHub | `GitLab` | `siGitlab` (#FC6D26) | `@gitbeaker/rest` |
  | tool | GitLab | `Jira` | `siJira` (#0052CC) | `jira.js` |

  Resulting order: DevOps & Deployment → Vercel, Cloudflare, Railway, Supabase, Docker, GitHub Actions,
  CI/CD Pipelines, Hostinger. Tools → Apidog, Bun.js, Git, GitHub, GitLab, Jira, Node.js, Postman,
  Microsoft Office (Word, Excel).
- `siCloudflare`, `siGithubactions`, `siGitlab`, `siJira` come from `simple-icons` (already a dependency).
- `cicdLogo` (`src/data/logos.ts`): a single-color 24×24 path, two curved arrows chasing each other round a circle
  (the usual "build → deploy → repeat" mark), `title: "CI/CD Pipelines"`, `hex: "52525B"` (neutral gray, so
  `StackLogo` switches it to the text color in dark mode, like Vercel and GitHub).
- **Counts after the change:** All 34 → 39; DevOps & Deployment 5 → 8; Tools 7 → 9. Other tabs unchanged.
- **Desktop / phone:** the grid is 4 columns on phones up to 6 on wide screens; the new tiles flow into it
  with the existing fade-up stagger. The marquee gains five logos. Nothing else moves.
- **Light / dark:** `StackLogo`'s existing rules apply: Jira's dark blue gets a light chip in dark mode;
  Cloudflare gets a dark chip in light mode (orange under 3:1 on white); GitHub Actions and GitLab need no
  chip; `cicdLogo` follows the text color.
- **States:** static data; no loading, empty or error state.

## Data and security
- New data: five stack entries and one SVG path, all static.
- Secrets: none.
- Private data check: no phone number, references, GPS or other people's data. No links to private
  GitLab or Jira workspaces (the tiles have no links).

## Accessibility and motion
- Each tile keeps its `sr-only` name and `title`; the live region reads the new counts ("Showing 8
  technologies" on DevOps & Deployment).
- Filter tabs stay ≥ 44px; no new controls.
- The new tiles use the existing fade-up and hover motion, which already respect `prefers-reduced-motion`.

## Acceptance criteria
- [x] The **DevOps & Deployment** tab shows 8 tiles, in the order above, including Cloudflare, GitHub Actions
      and CI/CD Pipelines; its count reads 8.
- [x] The **Tools** tab shows 9 tiles, including GitLab after GitHub and Jira after GitLab; its count reads 9.
- [x] **All** reads 39; no existing item changed category (Git and GitHub still under Tools).
- [x] The marquee and the `npm install @fric/stack` log include the five new items with the `pkg` names above.
- [x] Every new logo is visible and ≥ 3:1 against its tile in light and dark (CI/CD in text color in dark).
- [x] Checked at 375 px and 1440 px, light and dark; no horizontal scroll.
- [x] `npm run lint`, `npm run typecheck` and `npm run build` pass
- [x] `/code-audit` is clean

## Decisions
- **No category moves**, as the owner asked: new items are only added.
- **"CI/CD Pipelines" as its own tile** with a neutral hand-drawn icon, because CI/CD is a practice, not a
  brand, and borrowing another product's logo (e.g. Jenkins) would claim a tool the owner didn't name.
- **Cloudflare, not "Cloudflare Workers"**: one tile for the platform, matching how Vercel is listed.
- **Placement next to related items** (Cloudflare beside Vercel; GitLab and Jira beside GitHub) rather than at
  the end, so the grid reads in groups.

## Open questions
- None.
