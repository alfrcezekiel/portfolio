# Aelfric Ezekiel Amor (Iwiwi) · Portfolio

Single-page portfolio with a command palette (⌘K / Ctrl+K) and a role-typing terminal.
Live at <https://aelfricezekielamor.vercel.app>.

Built with React 19, Vite 7, TypeScript, Tailwind CSS 4 and [cmdk](https://cmdk.paco.me).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run lint
npm run typecheck
npm run build      # outputs dist/
npm run preview    # serves the build
```

## Where things are

| Path | What |
| --- | --- |
| `src/data/portfolio.ts` | **All content** (typed). Edit this to change text, projects, skills, links. |
| `src/index.css` | Design tokens (colors, radii, fonts), keyframes, reduced-motion rules |
| `src/components/` | `Header`, `Hero`, `HeroTerminal`, `Section`, `SectionHeading`, `Footer` |
| `src/components/sections/` | One file per page section |
| `src/components/stack/` | Tech stack: `Marquee`, `InstallLog`, `StackGrid`, `Monogram` |
| `src/components/palette/` | `CommandPalette` |
| `src/components/ui/` | Small shared pieces (`TerminalCard`, `ButtonLink`, `Chip`, icons…) |
| `src/hooks/` | `useTypewriter`, `useInView`, `useReducedMotion` |
| `src/lib/palette-items.ts` | Builds the palette groups from the data file |
| `public/resume.pdf` | Résumé served by every "Download résumé" link |

## Keyboard

- `⌘K` / `Ctrl+K`: open or close the command palette
- `g` then `a` `s` `p` `e` `k` `c` `i`: jump to about, stack, projects, experience, skills, certificates, interests

## Placeholders

Search the code for `TODO`. Still waiting on: project screenshots (Lakat Iloilo, CITE Module Tracker),
Lakat Iloilo live and case-study links, certificate links, Web Security and Code Testing skills,
an updated `public/resume.pdf`, and a 1200×630 Open Graph image.
