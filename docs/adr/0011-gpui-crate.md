# 0011. A GPUI crate with its own components

- Status: Accepted, fonts moved by 0013 and 0014, version and tag replaced by 0021
- Date: 2026-12-17

## Context

Native desktop apps in Rust need Grid. GPUI has no DOM, CSS or JavaScript, so nothing in `packages/react/` or `packages/core/src/` runs there. ADR 0008 left room for a second framework package.

## Decision

`packages/gpui/` is the crate `grid-gpui`, versioned and tagged on its own (`gpui-v<version>`), installed from git and not published on crates.io. Components are styled by hand, with the names and variants of the React ones. Their behaviour (focus traps, text editing, positioning, virtual lists) comes from `gpui-base`, which has no look of its own. `gpui` and `gpui-base` are the only runtime dependencies.

`scripts/gpui.py` generates tokens, density values, icon names and built-in texts from `shared/tokens.json`, `packages/core/base.css` and `packages/core/src/i18n.ts`; `verify.py` fails when they are out of date. The crate embeds TrueType fonts, because GPUI does not read the woff2 files of `packages/core/fonts/`; the TrueType files live in `packages/core/fonts/ttf/` (ADR 0013). Icons are picked by ligature name, as in the CSS: the code points Google publishes do not match the subset font.

## Consequences

- A token change reaches both packages. A change in a component has to be made twice.
- About 900 KB of fonts in the repo and in each app.
- GPUI is pre-1.0: a minor version can break the crate, and an app must use the same GPUI version as the crate.
- The repo pins Rust in `mise.toml`, because GPUI 0.3 does not build on Rust 1.99.
- Rejected: theming `gpui-component`, whose own look would have to be overridden part by part.
- Rejected: writing the behaviour by hand too. Text editing alone is tens of thousands of lines in `gpui-base`.
- Rejected: a webview, which is the React package with a native window around it.
