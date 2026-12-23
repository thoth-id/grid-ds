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

## Full page

The playground shows one component at a time (ADR 0022). Without a full page, it shows the content of `src/pages/<name>.rs` and its specimen tabs. A full page adds a summary, a playground, examples with their code, the API, keys, mouse gestures and guidelines. It lives in `playgrounds/gpui/src/docs/<name>/`, with `button/` as the model:

- `mod.rs`: `pub const DOC: Doc`, registered in `DOCS` in `docs/mod.rs`. API rows are written by hand from the builder methods: method name, argument types and default. Each example has its `title: "With an icon",` on one line, and no other line of the file starts with `title:`. `scripts/gallery.py` copies the API rows and the anatomy to the React playground, so run it after changing them. It reads literals, `api(..)` and consts of the file or of a shared `docs/*_rows.rs`.
- One file per example in `playgrounds/examples/<name>/`, named after its title, next to the `.tsx` of the same example, with a `pub fn` that returns the element or view. `mod.rs` reaches it with `#[path]` and shows both files with `include_str!`, so keep in it only the `use` lines and code a user needs. `stateless` turns a function without state into a view.
- `playground.rs`, when the component has props worth changing: typed state, the controls, and `code()`, which writes the Rust of the current values and leaves defaults out. Test that and the names in its `use` line. A component too wide to sit beside its controls uses `wide_frame`, which puts them under the preview.

Keep `src/pages/<name>.rs`: `--shot` and `scripts/parity.py` still draw it.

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
cargo run -- --page <name> --shot /tmp/<name>.png --gallery --section "API"
```

Look at the picture next to the React preview (`playgrounds/react/`), in light and dark, with hover, focus and open layers. The picture has two pixels per point; `--do` takes points. `--shot` draws the page of the component alone; `--gallery` draws the whole window, and `--section` scrolls it to a section first. It is taken 400ms after the last step on the test clock, so entry animations and fades have ended; `tests/motion.rs` checks them mid-way.
