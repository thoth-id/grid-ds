use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{Badge, Tone, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .gap(tokens::SPACE_3)
        .child(Badge::new("Online").dot(true).tone(Tone::Success))
        .child(Badge::new("Degraded").dot(true).tone(Tone::Warning))
        .child(Badge::new("Offline").dot(true).tone(Tone::Danger))
}
