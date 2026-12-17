# Grid: instructions for agents

Grid is a hand-made React 18 design system: square shapes, shared 1px borders, neutral colours, status colours only for state, IBM Plex, Material Symbols Sharp. One core and three densities: Product (`compact`), App (`comfortable`), Site (default).

Read before changing anything:
- `shared/rules.md`: the design rules and "Choosing a component". Every visual change must follow it.
- `shared/densities.md`: what changes per density.
- `docs/adding-a-component.md`: code style, file ownership and the quality bar for new components.

## Where things live

The repo follows `shared/` + `packages/<name>/` (ADR 0008): `shared/` holds what every framework follows, each package lives in its own folder.

- `shared/`: `tokens.json`, `rules.md`, `densities.md`.
- `packages/core/`: `base.css` (fonts, density variables, focus, utilities), `fonts/` (self-hosted), and `src/`:  logic that needs no React (dates, masks, CPF/CNPJ, i18n table, forms store, focus trap, keyboard roving, PWA, Pix, QR, charts and audio math, toast store), one file per domain. It may only import `packages/core/src/`; the build fails otherwise. Put new framework-free logic here and keep `packages/react/` for hooks and components. It is not installed alone: each framework package bundles it.
- `packages/react/src/index.ts`: the public API, one `export { ... } from` line per file for values and `export type { ... } from` lines for public types. `packages/react/src/global.ts` puts it on `window.Grid`.
- `packages/react/src/shared/`: code shared by many components, split by concern (`react.ts`, `i18n.ts` with `useT`, `icon.ts`, `hooks.ts`, `field.ts`, `input.ts`, `menu.ts`, `hold.ts`, `types.ts`), with its `.css`.
- `packages/react/src/components/<Name>/`: one folder per component with `<Name>.ts`, `<Name>.css`, `preview.html`, `README.md`. The group of a component is only the `<!-- @dsCard group="..." -->` tag on line 1 of its preview. A helper used by several components lives in `packages/react/src/shared/<name>.{ts,css}`, named after the family (forms, dates, pickers, overlays, popup, feedback, charts, chat, layout, mobile, brazil, pwa, check).
- `packages/react/test/<suite>.test.js`: browser tests, run by `scripts/check.py <suite>`.
- `packages/react/design/`: the files copied into `packages/react/dist/design/` (`design-system.json`, `package-readme.md`).
- `examples/<Name>/`: page examples (`preview.html`, `README.md`), not exported components.
- `pwa/`, `agents/skill/grid-ui/`, `scripts/`: PWA templates and CLI, the Agent Skill, the Python build and checks. They and `examples/`, `tests/visual/`, `package.json`, `tsconfig.json` and `tsdown.config.ts` stay at the root because they build and check every package.
- Edit only those sources, plus `packages/react/dist/README.md`. Never edit generated files: `packages/react/dist/` (the npm package) and `packages/react/dist/design/` (the Claude Design export). Rebuild them with the scripts.
- `docs/adr/`: architecture decisions. Read the ones that cover what you change; ask before going against an accepted one.
- `tests/visual/` is the screenshot baseline. Update it only when a visual change is intended (`python3 -I scripts/visual.py update --comp <Name>`), and say so in the commit.

## Code rules

- ES modules: import what a file uses (`import { h } from '../../shared/react'`) and export what others use. Add public names and types to `packages/react/src/index.ts`. No runtime dependencies. Run `pnpm install` once; tsdown bundles the code (ADR 0006).
- Every text a component writes goes through `t('<key>')` with a row in the `STRINGS` table in `packages/core/src/i18n.ts` (English and pt-BR with correct accents); `GridStringKey` is derived from it.
- Tokens only (`var(--gds-ink)`, `var(--gds-line)`...), no hard-coded colours. Radius 0 except radio dots and the record mark. No drop shadows outside floating layers (a 1px or 2px inset `box-shadow` as a focus ring or underline is fine), no glow, no gradients except the colour area and hue strip of `Input.Color` and the track fill of `Input.Slider`. The `Input.Color` thumb keeps its thin 1px outline ring (white border plus `box-shadow:0 0 0 1px`, no blur) as a functional exception.
- New Material Symbols names go in the sorted `&icon_names=` list in `packages/core/base.css`, or they render as text.
- Code must work on React 18 and 19 (`check.py <suite> --react 19`; verify.py runs the suites on both).
- TypeScript, strict (`pnpm typecheck`): export the props interfaces from the component file, with doc comments; `index.d.ts` is generated from them. No `any`, no casts that only silence errors. Import React only through `packages/react/src/shared/react` (`React.useMemo`, `h`).
- Previews that move must stay still when `window.__GRID_STILL` is true.

## Before saying a change works

```fish
python3 -I scripts/verify.py --quick   # build, previews light and dark, packages/react/dist/grid.css on its own, test suites, pwa templates, accessibility
python3 -I scripts/verify.py           # also every density and the screenshot comparison
```

The documentation site (GitHub Pages, deployed by `.github/workflows/pages.yml`) is built by `python3 -I scripts/site.py` into `harness/site/` after the build scripts; serve it with `python3 -m http.server -d harness/site`.

Look at the screenshots of what you changed (`python3 -I scripts/check.py <suite> --comp <Name> --theme dark --density comfortable` prints the path) in light and dark. Update the component README and `shared/rules.md` when behaviour or usage changes.

## Commits

Conventional Commits in English, lowercase, one logical change each. Generated files are committed with the change that caused them.

A change users notice adds a line under `## Unreleased` in `CHANGELOG.md` (Breaking, Added, Changed, Fixed, Removed), one change per line, naming the component or API. The version commit turns `Unreleased` into the version heading with its date, tag and compare link, and starts a new empty `Unreleased`.
