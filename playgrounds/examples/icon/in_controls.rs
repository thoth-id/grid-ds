use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{Button, IconButton, IconName, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .items_center()
        .gap(tokens::SPACE_3)
        .child(Button::new("download", "Download").icon(IconName::Download))
        .child(IconButton::new("delete", "Delete file", IconName::Delete))
}
