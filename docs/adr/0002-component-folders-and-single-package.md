# 0002. One folder per component and a single package

- Status: Accepted, partly superseded by 0003, 0006, 0008 and 0012
- Date: 2026-12-12

The group folders under `react/components/` were replaced by flat component folders in [0003](0003-flat-component-folders.md). The ES5 closure and the paste order were replaced by ES modules bundled with tsdown in [0006](0006-typescript-modules-and-tsdown.md).

## Context

Grid started as a Claude Design system export: ES5 code pasted into one closure on `window.Grid`. A component's code, CSS, types, test, preview and doc were spread over `src/base.*`, `src/parts/*`, `src/tests/*` and `project/components/<Name>/`, grouped by when they were added (`extras`, `parts`) rather than by purpose. Built output was committed in three places (`project/components/bundle.*`, `project/package/`, `npm/`).

## Decision

- Sources: `core/` holds what works without React (tokens, base CSS, design rules); `react/shared/` holds helpers; `react/components/<group>/<Name>/` holds everything for one component; templates are examples in `examples/`, not exported components.
- Build: keep the ES5 closure and the Python standard library scripts. Files are concatenated in a fixed order, so no module system and no dependencies are needed.
- Output: one committed `dist/` folder is the package root, so the package installs from GitHub with `pnpm add 'github:thoth-id/grid-ds#path:/dist'`. `dist/design/` is the export for the Claude Design "Grid" Design System and is left out of the package.
- One npm package. Its CSS works alone in any project; the React components are a layer on top.

## Consequences

- Finding, changing or adding a component touches one folder. Groups say what a component is for.
- Generated files still sit in git and make large diffs, but only in `dist/`.
- Code has no imports, so a helper's location is a convention, not something the tooling checks.
- Rejected for now: TypeScript + Vite + Vitest + Playwright, it would add dev dependencies and a full rewrite. Rejected for now: one package per framework, there is no second framework yet. Rejected for now: Web Components, a rewrite of every component.
