use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{ChatMessage, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_3)
        .w_full()
        .max_w(px(480.0))
        .child(
            ChatMessage::new("first")
                .author("João Pereira")
                .time("9:12 AM")
                .child("The X-ray is ready."),
        )
        .child(
            ChatMessage::new("second")
                .author("João Pereira")
                .grouped(true)
                .time("9:13 AM")
                .child("I can send it to you now."),
        )
}
