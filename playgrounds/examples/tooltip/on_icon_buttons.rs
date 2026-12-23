use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{IconButton, IconName, Tooltip, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .gap(tokens::SPACE_3)
        .child(Tooltip::new(
            "edit-tip",
            IconButton::new("edit", "Edit", IconName::Edit),
            "Edit",
        ))
        .child(Tooltip::new(
            "delete-tip",
            IconButton::new("delete", "Delete", IconName::Delete),
            "Delete",
        ))
}
