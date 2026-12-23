use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Progress, Tone, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_2)
        .w_full()
        .max_w(px(360.0))
        .child("Storage, 40%")
        .child(
            Progress::new("storage")
                .label("Storage")
                .tone(Tone::Success)
                .value(40.0),
        )
        .child("Seats, 82%")
        .child(
            Progress::new("seats")
                .label("Seats")
                .tone(Tone::Warning)
                .value(82.0),
        )
        .child("Emails, 96%")
        .child(
            Progress::new("emails")
                .label("Emails")
                .tone(Tone::Danger)
                .value(96.0),
        )
}
