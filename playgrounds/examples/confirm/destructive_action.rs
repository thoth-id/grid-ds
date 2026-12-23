use gpui::IntoElement;
use grid_gpui::{ActionTone, Button, Confirm};

pub fn example() -> impl IntoElement {
    Confirm::new(
        "delete",
        "Delete project?",
        "This removes Q4 report and its 12 files.",
    )
    .destructive(true)
    .action_label("Delete project")
    .trigger(Button::new("delete-button", "Delete project").tone(ActionTone::Danger))
}
