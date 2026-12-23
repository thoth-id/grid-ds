use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{Avatar, Size, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .items_center()
        .gap(tokens::SPACE_3)
        .child(Avatar::new().name("Ana Souza").size(Size::Sm))
        .child(Avatar::new().name("Ana Souza"))
        .child(Avatar::new().name("Ana Souza").size(Size::Lg))
}
