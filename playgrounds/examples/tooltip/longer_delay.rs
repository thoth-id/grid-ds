use gpui::IntoElement;
use grid_gpui::{IconButton, IconName, Tooltip};
use std::time::Duration;

pub fn example() -> impl IntoElement {
    Tooltip::new(
        "help-tip",
        IconButton::new("help", "Help", IconName::Help),
        "Help",
    )
    .delay(Duration::from_millis(1000))
}
