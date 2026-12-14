# Grid: instructions for agents

Grid is a hand-made React 18 design system: square shapes, shared 1px borders, neutral colours, status colours only for state, IBM Plex, Material Symbols Sharp. One core and three densities: Product (`compact`), App (`comfortable`), Site (default).

Read before changing anything:
- `core/rules.md`: the design rules and "Choosing a component". Every visual change must follow it.
- `core/densities.md`: what changes per density.
- `docs/adding-a-component.md`: code style, file ownership and the quality bar for new components.

## Where things live

- `core/`: `tokens.json`, `base.css` (fonts, density variables, focus, utilities), `rules.md`, `densities.md`, and the files copied into `dist/design/` (`design-system.json`, `package-readme.md`).
- `react/shared/`: code shared by many components, split by concern (`i18n.js` with the `STRINGS` table, `utils.js`, `icon.js`, `hooks.js`, `field.js`, `menu.js`, `hold.js`), with its `.css` and `.d.ts`.
- `react/components/<Name>/`: one folder per component with `<Name>.js`, `<Name>.css`, `<Name>.d.ts`, `preview.html`, `README.md`. The group of a component is only the `<!-- @dsCard group="..." -->` tag on line 1 of its preview. A helper used by several components lives in `react/shared/<group>.{js,css,d.ts}`, named after the family (actions, inputs, forms, dates, overlays, navigation, feedback, data, charts, chat, layout, mobile, audio, brazil, pwa).
- `react/tests/<suite>.test.js`: browser tests, run by `scripts/check.py <suite>`.
- `examples/<Name>/`: page examples (`preview.html`, `README.md`), not exported components.
- `pwa/`, `agents/skill/grid-ui/`, `scripts/`: PWA templates and CLI, the Agent Skill, the Python build and checks.
- Edit only those sources, plus `dist/README.md`. Never edit generated files: `dist/` (the npm package) and `dist/design/` (the Claude Design export). Rebuild them with the scripts.
- `docs/adr/`: architecture decisions. Read the ones that cover what you change; ask before going against an accepted one.
- `tests/visual/` is the screenshot baseline. Update it only when a visual change is intended (`python3 -I scripts/visual.py update --comp <Name>`), and say so in the commit.

## Code rules

- ES5 inside the bundle closure: `var`, `function`, `h(...)`, no JSX, no imports, no dependencies. Prefix helpers with the component or group name.
- Every text a component writes goes through `t('<key>')` with a row in the `STRINGS` table in `react/shared/i18n.js` (English and pt-BR with correct accents) and in the `GridStringKey` union in `react/shared/i18n.d.ts`.
- Tokens only (`var(--gds-ink)`, `var(--gds-line)`...), no hard-coded colours. Radius 0 except radio dots and the record mark. No shadows outside floating layers, no gradients, no glow.
- New Material Symbols names go in the sorted `&icon_names=` list in `core/base.css`, or they render as text.
- Code must work on React 18 and 19 (`check.py <suite> --react 19`; verify.py runs the suites on both).
- Types in `.d.ts` with no `any`. Keyboard, ARIA and pointer support like Radix.
- Previews that move must stay still when `window.__GRID_STILL` is true.

## Before saying a change works

```fish
python3 -I scripts/verify.py --quick   # build, previews light and dark, dist/grid.css on its own, test suites, pwa templates, accessibility
python3 -I scripts/verify.py           # also every density and the screenshot comparison
```

The documentation site (GitHub Pages, deployed by `.github/workflows/pages.yml`) is built by `python3 -I scripts/site.py` into `harness/site/` after the build scripts; serve it with `python3 -m http.server -d harness/site`.

Look at the screenshots of what you changed (`python3 -I scripts/check.py <suite> --comp <Name> --theme dark --density comfortable` prints the path) in light and dark. Update the component README and `core/rules.md` when behaviour or usage changes.

## Commits

Conventional Commits in English, lowercase, one logical change each. Generated files are committed with the change that caused them.
