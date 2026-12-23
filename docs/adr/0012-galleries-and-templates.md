# 0012. One gallery per package in examples/, page templates in templates/

- Status: Accepted, parity page added by 0013, gallery interface superseded by 0015, folder and interface by 0022
- Date: 2026-12-18

## Context

`examples/` held the full-page templates (login, dashboard...), and the GPUI gallery lived inside the crate (`packages/gpui/examples/gallery/`). The React package had no gallery. A component added to one package could be forgotten in the other without anyone noticing.

## Decision

- `examples/<package>/` holds one gallery per package, with the same interface: a sidebar of every component grouped by the `@dsCard group` tag of its React preview and filtered by a search field, a top bar with the page title, light and dark, and the three densities, and the selected component in the main area. `examples/react/` is static HTML and plain React with no build, serving each component's `preview.html` in an iframe; `examples/gpui/` is the crate `grid-gallery-gpui` (`publish = false`), which depends on `grid-gpui` by path.
- `scripts/gallery.py` writes the component list of both galleries from the previews and fails when a React component has no GPUI page or a GPUI page has no React component, unless `SUPPORT` says it is missing on that side. `verify.py` runs it with `--check`. Names that differ and the components that exist in one package only are listed in the script, not renamed. A GPUI page that shows a part of a component with no preview of its own (`PAGE_ONLY` in the script) has a React gallery page in `examples/react/pages/<Name>/preview.html`, written like a preview; it is not a component, so it stays out of the npm package and the design export.
- `templates/` holds the full-page templates. They are previews like the components, but not exported components.
- This replaces the root-tooling list of ADR 0008: `examples/` there is now `examples/` (galleries) and `templates/`.

## Consequences

- The crate `grid-gpui` has no example of its own and builds without the gallery dependencies. Its tests stay in `packages/gpui/`.
- A new component needs a GPUI page, or an entry in `SUPPORT` of `scripts/gallery.py` with the reason. Both galleries list every component and show, above the preview, where it is supported (React and GPUI: full, partial or missing) with the reason from `SUPPORT`; a component missing on one side shows an empty state there and a sidebar badge.
- `examples/gpui/` has its own `Cargo.lock` and `target/`.
- The docs site section "Examples" is now "Templates", at `templates/<Name>.html`.
- Rejected: a gallery inside each package folder (the root scripts that build and check every package would not see them); one gallery for both (a Rust window cannot show a React page, nor the reverse).
