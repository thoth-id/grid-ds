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
            ChatMessage::new("one-check")
                .own(true)
                .status(ChatStatus::Sent)
                .time("9:12 AM")
                .child("Sent, one check."),
        )
        .child(
            ChatMessage::new("two-checks")
                .own(true)
                .status(ChatStatus::Delivered)
                .time("9:13 AM")
                .child("Delivered, two checks."),
        )
        .child(
            ChatMessage::new("read-checks")
                .own(true)
                .status(ChatStatus::Read)
                .time("9:20 AM")
                .child("Read, two checks in the text colour."),
        )
}
