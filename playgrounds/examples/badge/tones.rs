use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{Badge, Tone, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .gap(tokens::SPACE_3)
        .child(Badge::new("Draft"))
        .child(Badge::new("New").tone(Tone::Info))
        .child(Badge::new("Paid").tone(Tone::Success))
        .child(Badge::new("Pending").tone(Tone::Warning))
        .child(Badge::new("Overdue").tone(Tone::Danger))
}
