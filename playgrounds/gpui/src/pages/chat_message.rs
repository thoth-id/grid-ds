use super::{matrix, still};
use gpui::{AnyView, App, Div, Window, div, prelude::*, px};
use grid_gpui::{
    ButtonVariant, ChatAttachment, ChatMessage, ChatStatus, IconButton, IconName, tokens,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Variants", view: variants },
    super::Tab { label: "Status", view: status },
];

fn invoice() -> [ChatAttachment; 2] {
    [
        ChatAttachment::new("invoice-4821.pdf").size("184 KB").href("#"),
        ChatAttachment::new("pix-receipt.png").size("96 KB").href("#"),
    ]
}

fn variants(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["received", "own"], &["default", "grouped", "attachments", "actions"], cx, |variant, side| {
                let own = side == 1;
                let mut message = ChatMessage::new(("variant", variant * 2 + side))
                    .own(own)
                    .time("9:20 AM")
                    .child("Can you send me the invoice?");

                if !own {
                    message = message.author("Marina Souza");
                }

                message = match variant {
                    1 => message.grouped(true),
                    2 => message.attachments(invoice()),
                    3 => message.actions([
                        IconButton::new(("copy", side), "Copy", IconName::ContentCopy)
                            .variant(ButtonVariant::Ghost),
                        IconButton::new(("retry", side), "Try again", IconName::Refresh)
                            .variant(ButtonVariant::Ghost),
                    ]),
                    _ => message,
                };

                div().w(px(360.0)).child(message).into_any_element()
            })
        },
        cx,
    )
}

fn status(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["text", "attachment"], &["sent", "delivered", "read"], cx, |state, kind| {
                let mut message = ChatMessage::new(("status", state * 2 + kind))
                    .own(true)
                    .time("9:20 AM")
                    .status([ChatStatus::Sent, ChatStatus::Delivered, ChatStatus::Read][state])
                    .child("Sure, it is attached.");

                if kind == 1 {
                    message = message
                        .attachments([ChatAttachment::new("invoice-4821.pdf").size("184 KB").href("#")]);
                }

                div().w(px(360.0)).child(message).into_any_element()
            })
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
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
