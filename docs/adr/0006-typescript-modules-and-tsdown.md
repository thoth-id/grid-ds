# 0006. TypeScript modules built by tsdown

- Status: Accepted, paths moved by 0008
- Date: 2026-12-14

Replaces the build part of [0002](0002-component-folders-and-single-package.md): the ES5 closure, the fixed paste order and "no dependencies".

## Context

Every `.js` file ran inside one closure, so files had no imports: a helper's location was a convention, the paste order mattered, and the 2,000 lines of `.d.ts` were written by hand next to code they could drift from. The ES5 style (`var`, `h(...)`) made 8,600 lines of components longer than they need to be. Some logic (dates, masks, i18n formatting, PWA state) does not need React at all and could serve another framework one day.

## Decision

- Sources are ES modules with explicit `import` and `export`. `react/index.ts` lists the public API and types; `react/global.ts` puts it on `window.Grid`. Sources are strict TypeScript, and `index.d.ts` is generated from them, replacing the hand-written `.d.ts` files.
- Code that needs no React lives in `core/lib/` as plain TypeScript with no React import (browser APIs are fine). `react/` wraps it in hooks and components.
- tsdown (Rolldown) bundles `react/global.ts` into the `window.Grid` IIFE (`bundle.js`) for the previews, the browser tests, the screenshots and the Claude Design export, and `react/index.ts` into the ESM `dist/index.js` for npm, with `'use client'` on top, and generates its declarations. `react` and `react-dom` stay external.
- Dev dependencies, managed with pnpm (version in `packageManager`, Node in `mise.toml`): `typescript`, `tsdown`, `react`, `react-dom`, `@types/react`, `@types/react-dom`. The package itself still has no runtime dependencies, and `react` and `react-dom` stay peer dependencies.
- The Python scripts stay: they call tsdown for the JavaScript and still build the CSS, the package, the docs, the Claude Design export and run every check.

## Consequences

- `pnpm install` is needed before any build or check, locally and in the Pages workflow.
- Bundler output replaces the readable closure in `dist/index.js` and `bundle.js`.
- Unused imports or a wrong path fail the build instead of failing in the browser.
- Rejected: esbuild (no `.d.ts`, a second tool for types), Rollup (plugins and more config), `bun build` (a second runtime for contributors and CI), Vite library mode (heavier, needs a plugin for types). Rejected for now: replacing the Python test harness with Vitest and Playwright, it is the safety net of this migration.
