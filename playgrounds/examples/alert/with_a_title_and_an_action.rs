use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{Alert, AlertContent, AlertTitle, Button, Size, Tone};

pub fn example() -> impl IntoElement {
    div().w_full().child(
        Alert::new()
            .tone(Tone::Warning)
            .child(AlertTitle::new("Your card expires soon"))
            .child(AlertContent::new(
                "Update it before 31 December to keep your plan.",
            ))
            .actions(Button::new("update-card", "Update card").size(Size::Sm)),
    )
}
