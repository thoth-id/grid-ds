use gpui::IntoElement;
use grid_gpui::{Button, ButtonVariant};

pub fn example() -> impl IntoElement {
    Button::new("saving", "Saving")
        .loading(true)
        .variant(ButtonVariant::Primary)
}
