use super::{column, still};
use gpui::{AnyView, App, Div, Window, div, prelude::*, px};
use grid_gpui::{ActionTone, ActiveTheme, IconName, MenuItem, Menubar, MenubarMenu};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
}

fn render(_window: &mut Window, cx: &mut App) -> Div {
    let muted = cx.theme().colors.ink_muted;
    let menubar = Menubar::new("app")
        .label("Application")
        .default_value("3")
        .menu(MenubarMenu::new("File").items([
            MenuItem::new("New session").shortcut("Ctrl+N"),
            MenuItem::new("Open session...").shortcut("Ctrl+O"),
            MenuItem::new("Save").icon(IconName::Save).shortcut("Ctrl+S"),
            MenuItem::separator(),
            MenuItem::new("Export mixdown...")
                .icon(IconName::Download)
                .shortcut("Ctrl+E"),
            MenuItem::new("Import audio")
                .icon(IconName::Upload)
                .disabled(true),
        ]))
        .menu(MenubarMenu::new("Edit").items([
            MenuItem::new("Undo").shortcut("Ctrl+Z"),
            MenuItem::new("Redo").shortcut("Ctrl+Shift+Z"),
            MenuItem::separator(),
            MenuItem::new("Duplicate channel").shortcut("Ctrl+D"),
            MenuItem::new("Delete channel")
                .icon(IconName::Delete)
                .tone(ActionTone::Danger),
        ]))
        .menu(MenubarMenu::new("View").items([
            MenuItem::label("Panels"),
            MenuItem::new("Show meters").shortcut("M"),
            MenuItem::new("Show routing").shortcut("R"),
            MenuItem::separator(),
            MenuItem::new("Zoom in").shortcut("Ctrl++"),
            MenuItem::new("Zoom out").shortcut("Ctrl+-"),
        ]))
        .menu(MenubarMenu::new("Channel").items([
            MenuItem::new("Mute").icon(IconName::VolumeUp).shortcut("Shift+M"),
            MenuItem::new("Solo").icon(IconName::Headphones).shortcut("Shift+S"),
            MenuItem::new("Arm for recording")
                .icon(IconName::Mic)
                .shortcut("Shift+R"),
        ]))
        .menu(MenubarMenu::new("Help").items([
            MenuItem::new("Keyboard shortcuts").shortcut("?"),
            MenuItem::new("Documentation").icon(IconName::Help),
        ]));

    column()
        .child(
            div()
                .text_size(px(13.0))
                .line_height(px(20.0))
                .text_color(muted)
                .child("Left and Right move between menus while one is open. Esc closes and returns focus to the menu name."),
        )
        .child(menubar)
}
