# 0014. packages/web replaces packages/core, fonts in shared/fonts per family

- Status: Accepted
- Date: 2026-12-18

## Context

`packages/core` held only web code: TypeScript logic in `src/` and `base.css`, bundled by the React package. The Rust crate uses none of it, so "core" promised more than it was. The fonts lived there too, as woff2 (web) and `ttf/` (GPUI) in separate trees, with the license files only beside the woff2 files. The GPUI crate reached into a package it has nothing else in common with.

## Decision

- `packages/web/` is web code shared by the web framework packages: `src/` (framework-free TypeScript logic) and `base.css`. It is bundled into each web package and may only import itself. `packages/core/` no longer exists.
- `shared/` is what every package uses: tokens, rules, densities and fonts.
- Fonts live in `shared/fonts/<family>/` (`ibm-plex/`, `material-symbols/`), one folder per family with both formats side by side and one `LICENSE.txt`. They are the same fonts: woff2 for the CSS, TTF for GPUI, which cannot read woff2. `shared/fonts/fonts.css` is the source of `grid.local.css`.
- The npm package ships the woff2 files and the licenses in `fonts/`, not the TTF files, so its paths do not change.

## Consequences

- Import paths in `packages/react/src/` change from `core/src` to `web/src`; the published package has the same files and API (only path comments inside generated files change).
- The crate reads `../../../shared/fonts/` instead of `../../core/fonts/ttf/`. Installing from git still works; publishing to crates.io is still ruled out.
- A native package such as GPUI uses `shared/` only. A future web package (Web Components) reuses `packages/web/`.
- Rejected: keeping the name `core` (it hides that the folder is web only); one folder per format (the two files of a font end up far apart, and the license goes with only one of them).
