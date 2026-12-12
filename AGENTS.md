# Grid: instructions for agents

Grid is a hand-made React 18 design system: square shapes, shared 1px borders, neutral colours, status colours only for state, IBM Plex, Material Symbols Sharp. One core and three densities: Product (`compact`), App (`comfortable`), Site (default).

Read before changing anything:
- `project/README.md`: the design rules and "Choosing a component". Every visual change must follow it.
- `project/variants.md`: what changes per density.
- `docs/adding-a-part.md`: code style, file ownership and the quality bar for new components.

## Where things live

- Edit only sources: `src/base.*` (core), `src/parts/<part>.*` (component groups), `src/tests/<part>.js`, `project/components/<Name>/preview.html` and `README.md`, `project/tokens.json`, `pwa/`, `skill/`, `scripts/`.
- Never edit generated files: `project/components/bundle.*`, `project/components/index.d.ts`, `project/package/`, `npm/`. Rebuild them with the scripts.
- `tests/visual/` is the screenshot baseline. Update it only when a visual change is intended (`python3 -I scripts/visual.py update --comp <Name>`), and say so in the commit.

## Code rules

- ES5 inside the bundle closure: `var`, `function`, `h(...)`, no JSX, no imports, no dependencies. Prefix part helpers with the part name.
- Every text a component writes goes through `t('<key>')` with a row in the `STRINGS` table in `src/base.js` (English and pt-BR with correct accents) and in the `GridStringKey` union in `src/base.d.ts`.
- Tokens only (`var(--gds-ink)`, `var(--gds-line)`...), no hard-coded colours. Radius 0 except radio dots and the record mark. No shadows outside floating layers, no gradients, no glow.
- New Material Symbols names go in the sorted `&icon_names=` list in `src/base.css`, or they render as text.
- Types in `.d.ts` with no `any`. Keyboard, ARIA and pointer support like Radix.
- Previews that move must stay still when `window.__GRID_STILL` is true.

## Before saying a change works

```fish
python3 -I scripts/verify.py --quick   # build, previews light and dark, part tests, pwa templates, accessibility
python3 -I scripts/verify.py           # also every density and the screenshot comparison
```

Look at the screenshots of what you changed (`python3 -I scripts/check.py <part> --theme dark --density comfortable` prints the path) in light and dark. Update the component README and `project/README.md` when behaviour or usage changes.

## Commits

Conventional Commits in English, lowercase, one logical change each. Generated files are committed with the change that caused them.
