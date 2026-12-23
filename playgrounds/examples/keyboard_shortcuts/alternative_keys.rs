use gpui::{IntoElement, px};
use grid_gpui::{Button, KeyboardShortcuts, KeyboardShortcutsGroup, KeyboardShortcutsItem};

pub fn example() -> impl IntoElement {
    KeyboardShortcuts::new("list-shortcuts")
        .groups([KeyboardShortcutsGroup::new("List").items([
            KeyboardShortcutsItem::new("Next row", "J").or("↓"),
            KeyboardShortcutsItem::new("Previous row", "K").or("↑"),
            KeyboardShortcutsItem::new("Open row", "O").or("↵"),
        ])])
        .hotkey(None)
        .title("List shortcuts")
        .width(px(420.0))
        .trigger(Button::new("show-list-shortcuts", "List shortcuts"))
}
