use gpui::{IntoElement, prelude::*, px};
use grid_gpui::{Align, IconButton, IconName, Popover};

pub fn example() -> impl IntoElement {
    Popover::new("details")
        .align(Align::End)
        .label("File details")
        .width(px(220.0))
        .trigger(IconButton::new(
            "details-button",
            "File details",
            IconName::Info,
        ))
        .child("Uploaded by Ana Souza on 3 March.")
}
