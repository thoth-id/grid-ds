use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{IconButton, IconName, Tooltip, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .items_center()
        .gap(tokens::SPACE_3)
        .child(Tooltip::new(
            "refresh-tip",
            IconButton::new("refresh", "Refresh the list", IconName::Refresh),
            "Refresh the list",
        ))
        .child(Tooltip::new(
            "copy-tip",
            IconButton::new("copy", "Copy link", IconName::ContentCopy),
            "Copy link",
        ))
}
