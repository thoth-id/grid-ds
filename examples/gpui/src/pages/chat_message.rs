use gpui::{AnyView, App, Div, Window, div, prelude::*, px};
use grid_gpui::{
    ButtonVariant, ChatAttachment, ChatMessage, ChatStatus, IconButton, IconName, tokens,
};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(render, cx)
}

fn render(_window: &mut Window, _cx: &mut App) -> Div {
    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_4)
        .max_w(px(520.0))
        .child(
            ChatMessage::new("question")
                .author("Marina Souza")
                .time("9:20 AM")
                .child("Can you send me the invoice?"),
        )
        .child(
            ChatMessage::new("answer")
                .own(true)
                .time("9:20 AM")
                .status(ChatStatus::Read)
                .child("Sure, it is attached."),
        )
        .child(
            ChatMessage::new("assistant")
                .author("Assistant")
                .time("9:20 AM")
                .child("I can issue the copy of the bill.")
                .actions([
                    IconButton::new("copy", "Copy", IconName::ContentCopy)
                        .variant(ButtonVariant::Ghost),
                    IconButton::new("retry", "Try again", IconName::Refresh)
                        .variant(ButtonVariant::Ghost),
                ]),
        )
        .child(
            ChatMessage::new("files")
                .own(true)
                .grouped(true)
                .status(ChatStatus::Delivered)
                .attachments([
                    ChatAttachment::new("invoice-4821.pdf").size("184 KB").href("#"),
                    ChatAttachment::new("pix-receipt.png").size("96 KB").href("#"),
                ])
                .child("Both files of the order."),
        )
}
