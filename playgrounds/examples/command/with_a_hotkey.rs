use gpui::IntoElement;
use grid_gpui::{Button, Command, CommandGroup, CommandItem, IconName};

pub fn example() -> impl IntoElement {
    Command::new("actions")
        .hotkey("mod+shift+p")
        .groups([CommandGroup::new("Actions").items([
            CommandItem::new("New order").icon(IconName::Add),
            CommandItem::new("Export orders").icon(IconName::Download),
        ])])
        .trigger(Button::new("actions-button", "Actions (Cmd+Shift+P)"))
}
