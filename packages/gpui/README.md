# grid-gpui

Grid for [GPUI](https://github.com/zed-industries/gpui), the Rust UI framework. Same tokens, densities, fonts and icons as the React package, drawn natively.

It has every component of the React package except the browser-only `InstallPrompt` and `NotificationPrompt`. Names and variants are the same, in Rust style: `Input.Select` is `InputSelect`, `onValueChange` is `on_value_change`.

## Install

Needs Rust 1.100 or newer and GPUI 0.3.

```toml
[dependencies]
grid-gpui = { git = "https://github.com/thoth-id/grid-ds", tag = "v0.5.0" }
gpui = "0.3.0"
gpui-base = "1.0.0"
gpui_platform = { version = "0.3.0", features = ["font-kit", "wayland", "x11"] }
```

On macOS GPUI compiles its shaders with the Metal toolchain (`xcodebuild -downloadComponent MetalToolchain`). Add the `runtime_shaders` feature of `gpui_platform` to build without it.

## Use

```rust
use gpui::{App, AppContext, Context, Entity, IntoElement, Render, Window, WindowOptions, div, prelude::*};
use gpui_base::Root;
use grid_gpui::{
    ActiveTheme, Appearance, Button, ButtonVariant, Density, IconName, Input, InputState, StyledExt,
    Theme, Toast, tokens,
};

struct Billing {
    name: Entity<InputState>,
}

impl Render for Billing {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let name = self.name.clone();

        div()
            .size_full()
            .flex()
            .flex_col()
            .items_start()
            .gap(tokens::SPACE_4)
            .p(tokens::SPACE_6)
            .bg(cx.theme().colors.bg)
            .text_color(cx.theme().colors.ink)
            .child(div().text_style(tokens::TEXT_H2).child("Billing"))
            .child(Input::new("name", &self.name).label("Company"))
            .child(
                Button::new("save", "Save")
                    .variant(ButtonVariant::Primary)
                    .icon(IconName::Check)
                    .on_click(move |_, _, cx| {
                        let saved = format!("Saved {}", name.read(cx).value());

                        Toast::show(cx, Toast::new(saved));
                    }),
            )
    }
}

fn main() {
    gpui_platform::application().run(|cx: &mut App| {
        grid_gpui::init(Theme::new(Appearance::Dark, Density::Compact), cx).expect("fonts load");
        cx.open_window(WindowOptions::default(), |window, cx| {
            let name = cx.new(|cx| InputState::new(window, cx));
            let page = cx.new(|_| Billing { name });

            cx.new(|cx| Root::new(page, window, cx))
        })
        .detach_and_log_err(cx);
    });
}
```

- `grid_gpui::init` runs once, before the first window. The root view of each window must be a `gpui_base::Root`: it draws toasts and dialogs, also the ones of `Toast::show`, `Confirm::ask` and `Confirm::alert`, and moves focus with Tab.
- The app owns the values: pass `.value(...)` or `.checked(...)` and change them in the `on_..._change` callback. Text fields keep their text in an `InputState` that the app creates. Forms use `FormState`.
- Change the theme or density while running with `Theme::new(...).apply(cx)`. `Appearance::from(window.appearance())` follows the system.
- The built-in texts are in English. `Strings::new(Language::PtBr).apply(cx)` changes them to Portuguese, and `.with(Text::..., "...")` replaces one.
- The crate does not read the local time zone. Pass the local date to the date fields and calendars with `.today(...)` (they use the UTC date without it), and the local time to the schedule views with `.now(...)`.
- `IconName` has the names in the `&icon_names=` list of `packages/web/base.css`.
- The usage rules are in `shared/rules.md`, and the playground pages in `playgrounds/gpui/src/pages/` and `playgrounds/gpui/src/docs/` show each component in use.

## Keyboard shortcuts

Declare the shortcuts once, bind them after `grid_gpui::init`, and run them where they belong with `on_shortcut` (ADR 0016):

```rust
use grid_gpui::{ShortcutCatalog, ShortcutDef, ShortcutsExt};

ShortcutCatalog::new([
    ShortcutDef::new("go.dashboard", "g d", "Go to dashboard").group("Navigation"),
    ShortcutDef::new("doc.save", "mod+s", "Save").within("Editor"),
])
.bind(cx);

div()
    .key_context("Editor")
    .track_focus(&self.focus)
    .on_shortcut("doc.save", cx.listener(|editor, _, window, cx| editor.save(window, cx)))
```

- The keys are the same strings as in React: `+` joins keys held together, a space separates the steps of a sequence (`n`, `mod+s`, `g d`, `mod+k mod+s`, `shift+?`, `f2`, `alt+enter`, `plus`). `mod` is Cmd on macOS and Ctrl elsewhere. `format_shortcut(keys, cx)` gives the text for a `shortcut` prop.
- `bind` uses `cx.bind_keys` with one action, `RunShortcut { id }`, and returns the problems it found (a malformed key or context, an id twice, two entries on the same keys in the same context, `g` beside `g d`). Debug builds also print them to stderr, since the crate has no logger; release builds print nothing, so check the returned `Vec` (it is `#[must_use]`). Entries in different contexts never conflict. A second catalog adds to the first.
- `within` is a GPUI key context predicate (`"Editor"`, `"Editor && mode == edit"`): the entry runs only while focus is inside an element with that `key_context`, and the deepest context wins. Without it the entry is the app's: it binds at `Root` (the root view of every window must be a `gpui_base::Root`, as `init` already asks: the catalog does not run in a window without one), so any `within` wins over it.
- `on_shortcut(id, handler)` is registered on an element that has the focus or contains it. To switch an entry off with the state of the app, register the handler only while it is on (`.when(on, |element| element.on_shortcut(...))`) and add its context to the element only then too, so the keymap and the `?` list agree.
- Single keys (no Cmd, Ctrl or Alt) get a context predicate that leaves out `Input`, `NumberInput`, `TimeField`, `Combobox`, `Select`, `ColorPicker`, `Form` and `TextView`, and, for entries without `within`, `Dialog` and `PopoverContent`: GPUI never runs them there, and `shift+?` is a single key too. An entry with `within` works inside a dialog when its context is inside it. Keys with Cmd, Ctrl or Alt run in fields. GPUI actions carry no event, so a held key is found by following key downs and ups (a Grid plugin on the `Root` reports the ups): a key that goes down again less than 150 ms after its last down, with no key up in between, is a repeat and runs nothing. A key up always clears it, and a press after 150 ms always runs, even if the key up was lost. The first repeat after the initial delay of the system (usually 250 ms or more) can run once more.
- `KeyboardShortcuts` without `groups` lists the entries whose context matches the focus it opened from, grouped by `group` ("General" by default), with the keys drawn for the platform. Its `hotkey` (`?`) and the `hotkey` of `Command` use the same key strings and the same guard, and list themselves (as "Keyboard shortcuts" and the dialog label, under "General") once rendered, but they are interceptors, not catalog entries, so they never conflict with one. An entry has one key string: there is no alternative key (React's `Open` with `O` or `↵` is two entries here).

## Differences from React

- Only some states animate: accordion, carousel, resizable lines, switch, checkbox, radio, progress and a few more. Hover and pressed colours change at once, without the React transitions. Layers (dialogs, sheets, popovers, menus, toasts and tooltips) fade in, and move in where React does, but do not animate when they close.
- The focus ring hides when the mouse moves, because GPUI then stops reporting keyboard use. Like a browser, the ring also shows before the first mouse press (a mouse move alone keeps it), so a layer that is open at the start has its ring. Controls of your own can use `keyboard_focus(window, cx)` for the same rule.
- GPUI has no live regions, so screen readers may not read toasts, new chat messages and other announcements.
- Letter spacing of `h1` and `display` is not applied: GPUI 0.3 has no such style.
- The app sorts `Table` rows and keeps the order of `Sortable` and `Kanban` in their callbacks.
- `Sortable` and `Kanban` scroll while dragging only when they have `.max_height(...)` or `.scroll_with(...)`.
- `DownloadButton` does not fetch a URL: the app returns the bytes or does the work.
- `InputPhoto` picks a file, without camera or crop. The dialog of `InputFile` cannot hide other file types, so they are refused after the choice.
- `Form` has no schema, `Scope` or `List`: fields are added to and removed from the `FormState`.
- Touch gestures such as long press are not ported.
- There is no `linkComponent`: GPUI has no client router, so an `href` opens in the browser and `on_click` handles the rest.
- `icon` takes an `IconName` or `IconSource::node(|cx| ..)` for your own element. List options are `InputOption::new(value, label)` with `.group(..)`, `.description(..)`, `.keywords(..)` and `.icon(..)`; `render_option` and `render_value` are methods of `InputSelect`, `InputCombobox` and `InputMultiSelect`. With `render_value`, `InputCombobox` keeps its box empty until the user types (no text to select or copy) and names the value on the element drawn in its place; Backspace on the empty box clears it. In a list with sections or descriptions every row has a fixed height.
- `Menu` replaces `DropdownMenu` and `ContextMenu` (same names as React): `Menu::new(id).trigger(button).items([MenuItem::new("Edit")])` opens under its trigger. Open it from code, also at a point, with a `MenuHandle` (`MenuHandle::new(cx)`, `.handle(&handle)` on the menu, then `open`, `open_at(point, ..)`, `close`, `is_open`); it replaces React's `ref` and `open({ x, y })`, and the point is in window coordinates. React's `menuContextProps(ref)` is the `MenuContext` trait: `div().id(..).track_focus(..).menu_context(&handle)` opens the menu on a right-click at the pointer, and on Shift+F10, the Menu key and, on macOS, Ctrl+Return where the menu sits, with the first row marked. A mouse open marks no row until an arrow key, like React. Differences: a `Menu` without a trigger is a zero-size box at the top left corner of its parent, so put it as the first child of the element that has the context attachment (keys open at that corner: GPUI does not tell the component the bounds of the focused element, so there is no bottom-left corner); the element must take focus for the keys to arrive; there is no `returnTo` (focus goes back to what had it before) and no check for editable text. Shift+F10, the Menu key and right-clicks inside the open panel do not reach the context area.
- `Anchor` is the unstyled floating panel the other layers share: it takes its content as children (React's `Anchor.Content`), the trigger with `.trigger(..)` (React's `Anchor.Trigger`; every overlay sets its opener this way, never in `new`), and `side` (`AnchorSide`), `align`, `offset`, `flip` and `mode` (`AnchorMode::Click` or `Hover`, which also opens on focus) as methods. GPUI has its own `Anchor` (a corner), so with `use gpui::*; use grid_gpui::*;` the name `Anchor` is ambiguous: import one of them by name or write `grid_gpui::Anchor`. A panel that does not fit on its side inside the window opens on the opposite side and shifts along the other axis to stay inside; `flip(false)` only shifts. Every floating component does this (popovers, menus, tooltips, hover cards, notification center, pickers); A `Menu` opened at a point stays at it and only shifts. The gap is measured from the trigger as it was drawn the frame before, so a panel opened over a trigger that moves follows it one frame late.
- `InputRadio` and `InputCheckbox` with `options` take `.layout(CheckLayout::List | CheckLayout::Cells)` and `.min_width(px(..))` (cells only), and an option can have a `.description(..)`. A group's `.label(..)` names it for screen readers and does not draw a legend, like `InputRadio`'s. `InputCheckbox` is one type: with `.options([InputCheckboxOption::new(..)])` it is a group (`.value(..)` and `.on_value_change(..)` carry a list of strings, and `.checked`, `.indeterminate` and `.on_checked_change` do not apply); without `options` it is the single checkbox. There is no name-based registration with the form: the app puts the values in a `FormField::value(key, FieldValue::Items(..))` and reports changes with `FormState::set_value`, as for any control it owns (`TilePicker` too).
- Shortcuts use GPUI's keymap: `within` is a key context predicate instead of a ref, there is no `enabled` option (register the handler only while it is on), a modal does not hide the entries outside it (an open `Dialog` is a context that single keys leave out), and `useShortcuts` has no equivalent hook: use `on_shortcut` on the element.

## Folders

- `src/`: the crate. `components/` has one file per component; `tokens.rs`, `density.rs`, `icon_name.rs` and `text.rs` are generated by `scripts/gpui.py`.
- `tests/`: `cargo test` files, one per component (cargo requires this name). The React browser tests are in `packages/react/tests/`.
- `target/`: cargo's build cache, ignored by git. It is not the equivalent of React's `dist/`: the crate is installed from git and built from source, so nothing generated is committed.
- No `design/`: that folder holds the sources of the Claude Design export, which only the React package has.
- Nothing shared is here: tokens, rules, densities and fonts are in `shared/`, and `scripts/gpui.py` generates the Rust files from them. `packages/web/` is web only and the crate does not use it.
- No `fonts/`: the TrueType files are in `shared/fonts/<family>/`, next to the woff2 files of the React package, and `src/fonts.rs` embeds them.

## Develop

`cargo test` runs from this folder. The playground, one component at a time, chosen in the sidebar or the search, is its own crate in `playgrounds/gpui/` at the repo root:

```fish
cd playgrounds/gpui
cargo run
cargo run -- --page button --shot button.png --dark --density compact   # PNG without opening a window
cargo run -- --page button --shot button.png --gallery --section "Sizes"   # the whole window
```

`src/tokens.rs`, `src/density.rs`, `src/icon_name.rs` and `src/text.rs` are generated: run `python3 -I scripts/gpui.py` from the repo root after changing `shared/tokens.json`, `packages/web/base.css` or the `STRINGS` table, with `--fonts` after adding an icon name.

The fonts are IBM Plex (SIL Open Font License) and Material Symbols (Apache 2.0). The crate embeds the TrueType files in `shared/fonts/<family>/`, next to the woff2 files of the React package, so both packages share one fonts folder. Because that folder is outside the crate, `grid-gpui` cannot be published to crates.io as it is (`publish = false`): cargo packages only the crate folder. Installing from git works, because cargo checks out the whole repo.
