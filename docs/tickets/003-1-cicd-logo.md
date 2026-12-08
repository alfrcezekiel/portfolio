# 003-1 · Hand-drawn CI/CD Pipelines logo

Spec: [003](../specs/003-stack-devops-tools-logos.md)   Status: done

## Change
- `src/data/logos.ts`: add `export const cicdLogo: Logo` with `title: "CI/CD Pipelines"`, `hex: "52525B"`
  and a single 24×24 `path`: two curved arrows round a circle (build → deploy → repeat), drawn as filled
  shapes so it reads at the tile's 72% size.
- Not yet used anywhere (003-2 adds it to the stack). This is the only unknown in spec 003, so it goes first.

## Acceptance
- [x] `cicdLogo` renders cleanly in `StackLogo` at the grid size (size-12 / size-14) and in the marquee.
- [x] Gray in light mode; switches to the text colour in dark mode (`data-mono="true"`).
- [x] Recognisable as a loop/pipeline at phone size; no clipped edges inside the 24×24 box.

## Checks
- [x] lint · typecheck · build
- [x] browser: desktop + phone, light + dark (checked together with 003-2, where it first appears)
- [x] /code-audit clean

## Done
- `src/data/logos.ts`: `cicdLogo` (`title: "CI/CD Pipelines"`, `hex: "52525B"`), two curved arrows round a circle.
- First draft was two linked rings with arrowheads; rendered large, the arrowheads cancelled out where they
  overlapped the rings' holes (nonzero fill) and the rings read as glasses. Redrawn as two annular sectors plus
  two triangles that don't overlap, so nothing cancels. Spec 003 and this ticket updated to the new shape.
- Verified: rendered at 300 px and 40 px on white and on #18181b; in the grid `data-mono="true"`, gray in light,
  text colour in dark; nothing clipped inside 24×24 (all points between 3.07 and 20.93).
- lint, typecheck, build pass; `/code-audit` clean.
