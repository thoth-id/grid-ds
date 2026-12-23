use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{IconButton, IconName, Size, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .items_center()
        .gap(tokens::SPACE_3)
        .child(IconButton::new("small", "Settings", IconName::Settings).size(Size::Sm))
        .child(IconButton::new("medium", "Settings", IconName::Settings).size(Size::Md))
        .child(IconButton::new("large", "Settings", IconName::Settings).size(Size::Lg))
}
