# Grid

A square, quiet design system: one core and three densities (Product `compact`, App `comfortable`, Site default), hand-made React 18 components on `window.Grid`, design tokens and a Tailwind theme.

## Layout

| Path | What it is |
| --- | --- |
| `src/base.*` | Core components, styles and types. |
| `src/parts/<part>.*` | Larger groups (audio, charts, structure, flow, kanban...), pasted into the bundle. |
| `src/tests/<part>.js` | Browser tests run by `scripts/check.py`. |
| `project/` | The published design system: rules (`README.md`, `variants.md`), `tokens.json`, a preview and README per component, and the generated `components/bundle.*` and `package/`. |
| `scripts/` | Build and check scripts (Python 3, standard library only). |
| `docs/adding-a-part.md` | Rules for adding a component group. |

## Commands

Agents: start with `AGENTS.md`. To build and run every check: `python3 -I scripts/verify.py` (`--quick` skips all densities and screenshots).

Edit `src/`, never the generated files, then:

```fish
python3 -I scripts/assemble.py            # project/components/bundle.js, bundle.css, index.d.ts
python3 -I scripts/package.py             # project/package/ (grid.css, tokens.css, Tailwind theme and preset)
python3 -I scripts/npm.py                 # npm/ (the @thoth-dev/grid-ds package: index.js, index.d.ts, CSS, Tailwind files)
python3 -I scripts/check.py all           # render every preview in headless Chrome, print errors
python3 -I scripts/check.py audio --theme dark --density compact
python3 -I scripts/visual.py update       # render every preview to tests/visual/ (the baseline); --comp A,B for some
python3 -I scripts/visual.py check        # render to harness/visual/ and compare with the baseline, diffs in harness/visual/diff/
python3 -I scripts/a11y.py                # axe-core on every preview, light and dark; exit 1 on serious or critical; --json FILE
```

`check.py` needs Google Chrome in `/Applications` and loads React from jsDelivr. Its output goes to `harness/` (ignored). "rendered nothing" for Progress and Skeleton is a known false positive.

`visual.py` and `a11y.py` also need Chrome, and download React, axe-core and the Google fonts once into `harness/visual/vendor/`, so renders do not depend on the network. Previews with live motion (timers, animation frames) should stay still when `window.__GRID_STILL` is true.

## Using it in a project

See `project/package/README.md`.


## License

MIT, see `LICENSE`. IBM Plex is under the SIL Open Font License and Material Symbols under Apache 2.0; both load from Google Fonts.
