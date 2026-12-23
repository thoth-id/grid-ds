# 0008. shared/ and packages/ layout, versioned per package

- Status: Accepted, `examples/` split by 0012, `tests/visual/` removed by 0013, `packages/core` renamed `packages/web` and fonts moved to `shared/fonts` by 0014, `pwa/` removed on 2026-12-18, versions and tags per package replaced by 0021
- Date: 2026-12-16

## Context

The `lib` repo settled on `shared/` for what every implementation shares and `packages/<name>/` for each implementation, versioned and tagged on its own. Grid had the same split under other names (`core/` and `react/`) with one `dist/` at the root and `v*` tags. Using the same layout in both repos makes a second framework (React Native, Web Components) a new folder instead of a reshuffle. ADR 0002 had rejected one package per framework "for now".

## Decision

- `shared/`: `tokens.json`, `rules.md`, `densities.md`. What every framework package follows.
- `packages/core/`: framework-free code (`src/`), `base.css` and self-hosted `fonts/`. It is not installed alone: tsdown bundles it into each framework package, so consumers still install one package. `src/` may only import itself (the build checks it).
- `packages/react/`: `src/` (index, global, shared, components), `test/`, `design/` (sources of the Claude Design export) and `dist/` (the committed npm package root, with `dist/design/` left out of the package).
- The tooling that builds and checks every package stays at the root: `scripts/`, `harness/`, `examples/`, `agents/`, `package.json`, `tsconfig.json`, `tsdown.config.ts`.
- Each installable package has its own version and tags, `react-v<version>` (first `react-v0.4.0`). Install: `pnpm add 'github:thoth-id/grid-ds#react-v0.4.0&path:/packages/react/dist'`. The old `v0.2.1` and `v0.3.0` tags stay and keep installing from `path:/dist`.

## Consequences

- Every app that installs Grid changes its install path once.
- A new framework adds `packages/<framework>/`, reuses `packages/core/src` and `shared/`, and gets its own tags.
- Paths are longer, and the Python scripts read the new folders.
- Rejected: an installable `packages/css` with its own tag (two installs for every React app); the strict lib rule that keeps all tooling inside the package (the scripts build the site and the design export across packages); keeping `v*` tags (tags would be ambiguous once a second package exists).
