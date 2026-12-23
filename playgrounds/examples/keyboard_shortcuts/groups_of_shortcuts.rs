use gpui::IntoElement;
use grid_gpui::{
    Button, IconName, KeyboardShortcuts, KeyboardShortcutsGroup, KeyboardShortcutsItem,
};

pub fn example() -> impl IntoElement {
    KeyboardShortcuts::new("shortcuts")
        .groups([
            KeyboardShortcutsGroup::new("Navigation").items([
                KeyboardShortcutsItem::new("Go to dashboard", "G D"),
                KeyboardShortcutsItem::new("Go to orders", "G O"),
            ]),
            KeyboardShortcutsGroup::new("Orders").items([
                KeyboardShortcutsItem::new("New order", "N"),
                KeyboardShortcutsItem::new("Save order", "⌘S"),
            ]),
        ])
        .trigger(Button::new("show-shortcuts", "Shortcuts").icon(IconName::Keyboard))
}
