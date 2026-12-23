use gpui::IntoElement;
use grid_gpui::{Button, Command, CommandGroup, CommandItem, IconName};

pub fn example() -> impl IntoElement {
    Command::new("go-to")
        .placeholder("Go to a page")
        .groups([CommandGroup::new("Pages").items([
            CommandItem::new("Dashboard").icon(IconName::Home),
            CommandItem::new("Orders").icon(IconName::Inbox),
            CommandItem::new("Customers").icon(IconName::Person),
        ])])
        .trigger(Button::new("go-to-button", "Go to").icon(IconName::Search))
}
