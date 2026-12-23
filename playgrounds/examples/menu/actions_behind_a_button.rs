use gpui::IntoElement;
use grid_gpui::{ActionTone, Button, IconName, Menu, MenuItem};

pub fn example() -> impl IntoElement {
    Menu::new("actions")
        .trigger(Button::new("actions-button", "Actions"))
        .label("Actions")
        .items([
            MenuItem::new("Rename").icon(IconName::Edit).shortcut("F2"),
            MenuItem::new("Duplicate")
                .icon(IconName::ContentCopy)
                .shortcut("Ctrl+D"),
            MenuItem::separator(),
            MenuItem::new("Delete")
                .icon(IconName::Delete)
                .tone(ActionTone::Danger),
        ])
}
