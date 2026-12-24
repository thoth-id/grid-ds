# Grid

A square, quiet design system: one core and three densities (Product `compact`, App `comfortable`, Site default), hand-made React 18 components on `window.Grid`, a Rust crate for GPUI, design tokens and a Tailwind theme.

## Layout

| Path | What it is |
| --- | --- |
| `shared/` | What every package uses: tokens (`tokens.json`), the design rules (`rules.md`), the densities (`densities.md`) and the self-hosted fonts (`fonts/`, woff2 for the CSS and TrueType for GPUI). |
| `packages/web/` | Web code shared by the web framework packages: `base.css` (fonts, density variables, focus, utilities) and, in `src/`, the logic that needs no React (dates, masks, i18n, forms store, focus, PWA, Pix, QR...), bundled into each framework package. |
| `packages/gpui/` | The Rust crate `grid-gpui`: theme, tokens and components for native apps on GPUI (see its `README.md`). |
| `packages/react/src/index.ts`, `packages/react/src/global.ts` | The public API (every export of the package), and the entry that puts it on `window.Grid`. |
| `packages/react/src/shared/` | Code shared by many components: strings and `GridProvider` helpers, utilities, icons, hooks, field and menu, plus one `<group>.*` helper file for each family of components (`dates.ts`, `charts.css`...). |
| `packages/react/src/components/<Name>/` | One folder per component: `<Name>.ts`, `.css`, `preview.html` and `README.md`. The group of a component is the `@dsCard group` tag on line 1 of its preview. |
| `packages/react/tests/<suite>.test.js` | Browser tests, run by `scripts/check.py <suite>`. |
| `packages/react/design/` | Sources of the Claude Design export only (`design-system.json`, `package-readme.md`). |
| `playgrounds/react/`, `playgrounds/gpui/` | One playground app per package with the same interface: one page per component, with its code, API and examples (see Commands). |
| `templates/` | Full-page templates (login, dashboard, checkout...), not exported components. |
| `agents/skill/grid-ui/` | The Agent Skill that tells an agent how to use Grid. |
| `scripts/` | Build and check scripts (Python 3, standard library only). They bundle the JavaScript with tsdown (`tsdown.config.ts`). |
| `packages/react/dist/` | Generated npm package (`@thoth-dev/grid-ds`), committed. `packages/react/dist/design/` is the generated Claude Design export and is left out of the package. |
| `docs/adding-a-component.md` | Rules for adding a component. |
| `docs/adding-a-gpui-component.md` | Rules for porting a component to the Rust crate. |
| `docs/adr/` | Architecture decisions (package name and prefix, source layout, flat component folders, `createForm`, self-hosted fonts, TypeScript modules and tsdown, code style, `shared/` and `packages/`, the GPUI crate, galleries, playgrounds and templates, visual checks and fonts, `packages/web` and fonts per family). |

## Commands

Agents: start with `AGENTS.md`. To build and run every check: `python3 -I scripts/verify.py` (`--quick` skips all densities).

Edit the sources, never `packages/react/dist/`, then:

```fish
pnpm install                              # once: tsdown and TypeScript (Node from mise.toml)
python3 -I scripts/assemble.py            # packages/react/dist/design/components/bundle.js, bundle.css, index.d.ts
python3 -I scripts/package.py             # packages/react/dist/design/package/ (grid.css, tokens.css, Tailwind theme and preset)
python3 -I scripts/design.py              # the rest of packages/react/dist/design/ (rules, tokens, a preview and README per component)
python3 -I scripts/npm.py                 # packages/react/dist/ (the @thoth-dev/grid-ds package: index.js, index.d.ts, CSS, Tailwind files)
python3 -I scripts/gpui.py                # packages/gpui/src/ tokens, densities and icon names (--fonts downloads the TrueType fonts into shared/fonts/<family>/ first)
python3 -I scripts/check.py all           # render every preview in headless Chrome, print errors
python3 -I scripts/check.py audio --theme dark --density compact   # one test suite, with its previews
python3 -I scripts/visual.py              # render `main` (in a temporary worktree) and this tree, React previews and GPUI pages, diffs in harness/visual/diff/; --base <ref>, --comp A,B, --theme, --density, --only react|gpui
python3 -I scripts/parity.py              # harness/parity/index.html: React previews and GPUI pages side by side, filter by group; --comp A,B, --dark, --density
python3 -I scripts/a11y.py                # axe-core on every preview, light and dark; exit 1 on serious or critical; --json FILE
python3 -I scripts/gallery.py             # component lists of both playgrounds from the previews, and a check that both show the same components and examples
python3 -I scripts/playground.py          # React playground app in harness/playgrounds/react/
python3 -I scripts/site.py                # the site in harness/site/: the landing page of site/ and the React playground (after the four build scripts and playground.py); serve it with `python3 -m http.server -d harness/site`
```

Playgrounds: for React, run `python3 -I scripts/playground.py`, then `python3 -m http.server` from the repo root and open `http://localhost:8000/playgrounds/react/` (needs the build scripts above and the network for React from jsDelivr). `#Button?size=lg` opens a component with its playground values; `?only=<Name>&theme=dark&density=compact` renders one page alone, for screenshots, and `#<section>` scrolls to a section. For GPUI, `cd playgrounds/gpui && cargo run`; `--page <name>` opens a component (with `--shot`, renders its Overview page; add `--tab <label>` for a specimen tab), `--dark` and `--density compact|comfortable` set the look, and `--shot <file.png>` writes a picture without a window (`--gallery` takes the whole window).

`check.py` needs Google Chrome in `/Applications` and loads React 18 from jsDelivr, or React 19 from the npm registry with `--react 19`. Its output goes to `harness/` (ignored). "rendered nothing" for Progress and Skeleton is a known false positive.

`visual.py` and `a11y.py` also need Chrome, and download React, axe-core and the Google fonts once into `harness/visual/vendor/`, so renders do not depend on the network. No screenshots are committed: `visual.py` renders both sides on your machine, so a difference is a real change. Its GPUI part builds both trees, and is skipped when the base ref has no `playgrounds/gpui`. Previews with live motion (timers, animation frames) should stay still when `window.__GRID_STILL` is true.

## Using it in a project

See `packages/react/dist/README.md` for the npm package (`pnpm add 'github:thoth-id/grid-ds#v0.5.0&path:/packages/react/dist'`) and `packages/react/design/package-readme.md` for the plain files. For Rust, see `packages/gpui/README.md`.


## License

MIT, see `LICENSE`. IBM Plex is under the SIL Open Font License and Material Symbols under Apache 2.0; `grid.css` loads them from Google Fonts and `grid.local.css` serves them from the package.
