use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{Avatar, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .items_center()
        .gap(tokens::SPACE_3)
        .child(Avatar::new().name("Carla Dias"))
        .child(Avatar::new().name("Acme"))
        .child(Avatar::new())
}
