# 0001. Package name and gds prefix

- Status: Accepted
- Date: 2026-12-12

## Context

Grid moved to the thoth-id GitHub organization as a public MIT repo. The package was `@geisonjr/grid`, and the CSS used `g-*` classes, unprefixed tokens (`--ink`, `--primary`, `--bg`) and `data-theme` / `data-density` on `<html>`. Apps that load Grid next to other CSS (shadcn/ui, daisyUI, their own variables) would clash on those names, often silently.

## Decision

- The package is `@thoth-dev/grid-ds`, matching the `thoth-id/grid-ds` repo. "grid" alone reads as a data table or CSS Grid library.
- Everything Grid puts in the page's global CSS namespace uses `gds`: classes `gds-*`, custom properties `--gds-*` (tokens and internal ones), attributes `data-gds-theme` and `data-gds-density`.
- Tailwind utility names (`bg-surface`, `text-ink-muted`, `shadow-popover`) stay short; they map to the `--gds-*` variables.
- `core/tokens.json` keeps short token names; the build scripts add the prefix.

## Consequences

- Grid can sit next to other libraries and app CSS without name collisions.
- Class names and variables are longer to type. New components and docs must use the prefix; a short name slipping in is a bug.
- Renaming again later breaks every app that uses the classes or variables directly.
- Rejected: `grid-` prefix, confused with CSS Grid properties. Rejected: prefixing only classes, the unprefixed tokens are the bigger clash risk.
