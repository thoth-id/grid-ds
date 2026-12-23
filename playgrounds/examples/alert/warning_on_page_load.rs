use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{Alert, AlertContent, AlertRole, AlertTitle, Tone};

pub fn example() -> impl IntoElement {
    div().w_full().child(
        Alert::new()
            .tone(Tone::Warning)
            .role(Some(AlertRole::Status))
            .child(AlertTitle::new("Read-only mode"))
            .child(AlertContent::new("Maintenance ends at 18:00.")),
    )
}
