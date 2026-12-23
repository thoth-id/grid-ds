use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{Button, Size, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .items_center()
        .gap(tokens::SPACE_3)
        .child(Button::new("small", "Small").size(Size::Sm))
        .child(Button::new("medium", "Medium").size(Size::Md))
        .child(Button::new("large", "Large").size(Size::Lg))
}
