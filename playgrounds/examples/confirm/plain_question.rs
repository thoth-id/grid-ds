use gpui::IntoElement;
use grid_gpui::{Button, Confirm};

pub fn example() -> impl IntoElement {
    Confirm::new(
        "publish",
        "Publish the report?",
        "Everyone in the team will be able to read it.",
    )
    .trigger(Button::new("publish-button", "Publish"))
}
