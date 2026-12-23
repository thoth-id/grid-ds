# Porting a component to GPUI

Paths are relative to the repo root. Read `shared/rules.md` and ADR 0011 first, then `packages/gpui/src/components/button.rs`, the model for a component.

The React component is the specification: its `.ts` (behaviour, keyboard, accessibility), `.css` (sizes, colours, states), `README.md` (usage) and `preview.html`, in `packages/react/src/components/<Name>/`. The Rust one must look and behave the same on a desktop.

## Files

- `packages/gpui/src/components/<name>.rs`: the component. Small companions stay in the same file.
- `packages/gpui/src/components/mod.rs` and `packages/gpui/src/lib.rs`: one line each, `pub mod <name>;` and `pub use components::<name>::{...};`. Export only what apps use.
- `playgrounds/gpui/src/pages/<name>.rs`, plus one line in the `pages!` list: the content of `preview.html`. Then run `python3 -I scripts/gallery.py`: it adds the page to the sidebar and fails if the React name and the page name differ (add them to `SPELLING` in that script). Specimen tabs of the React gallery (`playgrounds/react/specimens/<group>.js`) go in the page's `TABS` const with the same labels; the script fails when they differ.
- `packages/gpui/src/core/<domain>.rs`: logic without UI (dates, masks, chart math), ported from `packages/web/src/<domain>.ts` with its edge cases and unit tests.
- `packages/gpui/tests/<name>.rs`: only for behaviour, such as keyboard, selection, opening and closing.
- `packages/gpui/src/shared.rs`: helpers used by several components (`focus_ring`, `raised`, `floating`).

Never edit `tokens.rs`, `density.rs`, `icon_name.rs` or `text.rs`: `scripts/gpui.py` generates them.

## API

- Names follow the React props (ADRs 0009 and 0010): `variant`, `tone`, `size`, `disabled`, `on_<prop>_change`, `open` with `on_open` and `on_close`. Builder methods take and return `self`.
- Without state of its own: `#[derive(IntoElement)]` and `RenderOnce`, created with `Name::new(id, ...)` when it is interactive.
- The app owns the value: pass it in (`.checked(true)`) and report changes with a callback `Fn(&T, &mut Window, &mut App)`. State the app does not care about (open, highlighted row) lives in `window.use_keyed_state`. Use an `Entity` such as `InputState` only when the app has to drive it from outside.
- Sections are parts, as in React: `Card::new().child(CardHeader::new()...)`.
- Use enums instead of strings and booleans that exclude each other.

## Rules

- Behaviour comes from `gpui_base` when it has the primitive (`Dialog`, `Popover`, `Select`, `Input`, `v_virtual_list`...). Read its source in `~/.cargo/registry/src/*/gpui-base-1.0.0/src/`. Write it by hand when the primitive does not fit.
- `gpui` and `gpui_base` are the only dependencies. Ask before adding another.
- Colours, spacing, type and control heights come from `cx.theme()` and `tokens`. Sizes that the CSS writes as plain numbers are plain `px(...)`. No radius except radio dots and the record mark, no gradients, shadows only through `shared::floating`.
- Every size that the CSS reads from a density variable comes from `cx.theme().density`.
- Every text the component writes comes from `cx.text(Text::...)`. The keys are generated from the React table.
- Every control works from the keyboard, shows `focus_ring` only on keyboard focus (drawn inside the element, never outside; checkbox, radio and switch ring their row; ADR 0018), has a `role` and an `aria_label`, and ends with `.a11y_disabled(...)` when it can be disabled.
- Draw a border or ring over the next sibling with `shared::raised`, never with `deferred`: deferred content is not clipped by its scroll panel, and focusable items inside it go to the end of the Tab order.
- Motion respects `cx.reduce_motion()`.
- Doc comments say what a name does not. No section banners, no commented-out code, no `unwrap` on app data.

## Check

`cargo test` from `packages/gpui/`, then from `playgrounds/gpui/`:

```fish
cargo run -- --page <name> --shot /tmp/<name>.png
cargo run -- --page <name> --shot /tmp/<name>.png --dark --density compact
cargo run -- --page <name> --shot /tmp/<name>.png --do "click 60,30; keys down enter; hover 100,60; wait 300"
```

Look at the picture next to the React preview (`playgrounds/react/`), in light and dark, with hover, focus and open layers. The picture has two pixels per point; `--do` takes points. It is taken 400ms after the last step on the test clock, so entry animations and fades have ended; `tests/motion.rs` checks them mid-way.
