use gpui::IntoElement;
use grid_gpui::{Button, Menu, MenuItem};

pub fn example() -> impl IntoElement {
    Menu::new("share")
        .trigger(Button::new("share-button", "Share and export"))
        .label("Share and export")
        .items([
            MenuItem::label("Share"),
            MenuItem::new("Copy link"),
            MenuItem::new("Invite people"),
            MenuItem::separator(),
            MenuItem::label("Export"),
            MenuItem::new("Export PDF"),
            MenuItem::new("Export CSV").disabled(true),
        ])
}
