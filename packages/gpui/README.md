# grid-gpui

Grid for [GPUI](https://github.com/zed-industries/gpui), the Rust UI framework. Same tokens, densities, fonts and icons as the React package, drawn natively.

It has every component of the React package except the browser-only `InstallPrompt` and `NotificationPrompt`. Names and variants are the same, in Rust style: `Input.Select` is `InputSelect`, `onValueChange` is `on_value_change`.

## Install

Needs Rust 1.100 or newer and GPUI 0.3.

```toml
[dependencies]
grid-gpui = { git = "https://github.com/thoth-id/grid-ds", tag = "gpui-v0.1.0" }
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
    Theme, Toast, toast, tokens,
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

                        toast(cx, Toast::new(saved));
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

- `grid_gpui::init` runs once, before the first window. The root view of each window must be a `gpui_base::Root`: it draws toasts and dialogs and moves focus with Tab.
- The app owns the values: pass `.value(...)` or `.checked(...)` and change them in the `on_..._change` callback. Text fields keep their text in an `InputState` that the app creates. Forms use `FormState`.
- Change the theme or density while running with `Theme::new(...).apply(cx)`. `Appearance::from(window.appearance())` follows the system.
- The built-in texts are in English. `Strings::new(Language::PtBr).apply(cx)` changes them to Portuguese, and `.with(Text::..., "...")` replaces one.
- The crate does not read the local time zone. Pass the local date to the date fields and calendars with `.today(...)` (they use the UTC date without it), and the local time to the schedule views with `.now(...)`.
- `IconName` has the names in the `&icon_names=` list of `packages/web/base.css`.
- The usage rules are in `shared/rules.md`, and the gallery pages in `examples/gpui/src/pages/` show each component in use.

## Differences from React

- Only some states animate: accordion, carousel, resizable lines, switch, checkbox, radio, progress and a few more. Hover and pressed colours, and the entry of dialogs, sheets, popovers, toasts and tooltips, change at once, without the React transitions.
- The focus ring hides when the mouse moves, because GPUI then stops reporting keyboard use. Like a browser, the ring also shows before the first mouse press (a mouse move alone keeps it), so a layer that is open at the start has its ring. Controls of your own can use `keyboard_focus(window, cx)` for the same rule.
- GPUI has no live regions, so screen readers may not read toasts, new chat messages and other announcements.
- Letter spacing of `h1` and `display` is not applied: GPUI 0.3 has no such style.
- The app sorts `Table` rows and keeps the order of `Sortable` and `Kanban` in their callbacks.
- `Sortable` and `Kanban` scroll while dragging only when they have `.max_height(...)` or `.scroll_with(...)`.
- `DownloadButton` does not fetch a URL: the app returns the bytes or does the work.
- `InputPhoto` picks a file, without camera or crop. The dialog of `InputFile` cannot hide other file types, so they are refused after the choice.
- `Form` has no schema, `Scope` or `List`: fields are added to and removed from the `FormState`.
- Touch gestures such as long press are not ported.

## Folders

- `src/`: the crate. `components/` has one file per component; `tokens.rs`, `density.rs`, `icon_name.rs` and `text.rs` are generated by `scripts/gpui.py`.
- `tests/`: `cargo test` files, one per component (cargo requires this name). The React browser tests are in `packages/react/tests/`.
- `target/`: cargo's build cache, ignored by git. It is not the equivalent of React's `dist/`: the crate is installed from git and built from source, so nothing generated is committed.
- No `design/`: that folder holds the sources of the Claude Design export, which only the React package has.
- Nothing shared is here: tokens, rules, densities and fonts are in `shared/`, and `scripts/gpui.py` generates the Rust files from them. `packages/web/` is web only and the crate does not use it.
- No `fonts/`: the TrueType files are in `shared/fonts/<family>/`, next to the woff2 files of the React package, and `src/fonts.rs` embeds them.

## Develop

`cargo test` runs from this folder. The gallery, a page per component, is its own crate in `examples/gpui/` at the repo root:

```fish
cd examples/gpui
cargo run
cargo run -- --page button --shot button.png --dark --density compact   # PNG without opening a window
```

`src/tokens.rs`, `src/density.rs`, `src/icon_name.rs` and `src/text.rs` are generated: run `python3 -I scripts/gpui.py` from the repo root after changing `shared/tokens.json`, `packages/web/base.css` or the `STRINGS` table, with `--fonts` after adding an icon name.

The fonts are IBM Plex (SIL Open Font License) and Material Symbols (Apache 2.0). The crate embeds the TrueType files in `shared/fonts/<family>/`, next to the woff2 files of the React package, so both packages share one fonts folder. Because that folder is outside the crate, `grid-gpui` cannot be published to crates.io as it is (`publish = false`): cargo packages only the crate folder. Installing from git works, because cargo checks out the whole repo.
