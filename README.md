# Grid

A square, quiet design system: one core and three densities (Product `compact`, App `comfortable`, Site default), hand-made React 18 components on `window.Grid`, design tokens and a Tailwind theme.

## Layout

| Path | What it is |
| --- | --- |
| `core/` | Tokens (`tokens.json`), `base.css` (fonts, density variables, focus, utilities), the design rules (`rules.md`) and the densities (`densities.md`). |
| `react/shared/` | Code shared by many components: strings and `GridProvider` helpers, utilities, icons, hooks, field and menu. |
| `react/components/<group>/<Name>/` | One folder per component: `<Name>.js`, `.css`, `.d.ts`, `preview.html` and `README.md`. Groups: actions, inputs, forms, dates, overlays, navigation, feedback, data, charts, chat, layout, mobile, audio, brazil, pwa. |
| `react/components/<group>/<group>.test.js` | Browser tests of the group, run by `scripts/check.py <group>`. |
| `examples/` | Page examples (login, dashboard, checkout...), not exported components. |
| `pwa/` | Service worker, manifest, head snippet and the `grid-pwa` CLI. |
| `agents/skill/grid-ui/` | The Agent Skill that tells an agent how to use Grid. |
| `scripts/` | Build and check scripts (Python 3, standard library only). |
| `tests/visual/` | Screenshot baseline. |
| `dist/` | Generated npm package (`@thoth-dev/grid-ds`), committed. `dist/design/` is the generated Claude Design export and is left out of the package. |
| `docs/adding-a-component.md` | Rules for adding a component. |
| `docs/adr/` | Architecture decisions (package name and prefix, source layout). |

## Commands

Agents: start with `AGENTS.md`. To build and run every check: `python3 -I scripts/verify.py` (`--quick` skips all densities and screenshots).

Edit the sources, never `dist/`, then:

```fish
python3 -I scripts/assemble.py            # dist/design/components/bundle.js, bundle.css, index.d.ts
python3 -I scripts/package.py             # dist/design/package/ (grid.css, tokens.css, Tailwind theme and preset)
python3 -I scripts/design.py              # the rest of dist/design/ (rules, tokens, a preview and README per component)
python3 -I scripts/npm.py                 # dist/ (the @thoth-dev/grid-ds package: index.js, index.d.ts, CSS, Tailwind files)
python3 -I scripts/check.py all           # render every preview in headless Chrome, print errors
python3 -I scripts/check.py audio --theme dark --density compact   # one group, with its tests
python3 -I scripts/visual.py update       # render every preview to tests/visual/ (the baseline); --comp A,B for some
python3 -I scripts/visual.py check        # render to harness/visual/ and compare with the baseline, diffs in harness/visual/diff/
python3 -I scripts/a11y.py                # axe-core on every preview, light and dark; exit 1 on serious or critical; --json FILE
```

`check.py` needs Google Chrome in `/Applications` and loads React from jsDelivr. Its output goes to `harness/` (ignored). "rendered nothing" for Progress and Skeleton is a known false positive.

`visual.py` and `a11y.py` also need Chrome, and download React, axe-core and the Google fonts once into `harness/visual/vendor/`, so renders do not depend on the network. Previews with live motion (timers, animation frames) should stay still when `window.__GRID_STILL` is true.

## Using it in a project

See `dist/README.md` for the npm package (`pnpm add 'github:thoth-id/grid-ds#path:/dist'`) and `core/package-readme.md` for the plain files.


## License

MIT, see `LICENSE`. IBM Plex is under the SIL Open Font License and Material Symbols under Apache 2.0; both load from Google Fonts.
