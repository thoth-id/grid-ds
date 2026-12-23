use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{ChatMessage, ChatStatus, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_3)
        .w_full()
        .max_w(px(480.0))
        .child(
            ChatMessage::new("received")
                .author("Camila Rocha")
                .time("9:12 AM")
                .child("Can we move the appointment to 10?"),
        )
        .child(
            ChatMessage::new("sent")
                .own(true)
                .status(ChatStatus::Read)
                .time("9:13 AM")
                .child("Yes, 10 works."),
        )
}
