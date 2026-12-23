#[path = "../../../../examples/chat_message/actions_under_a_message.rs"]
mod actions_under_a_message;
#[path = "../../../../examples/chat_message/attachments.rs"]
mod attachments;
#[path = "../../../../examples/chat_message/delivery_status.rs"]
mod delivery_status;
#[path = "../../../../examples/chat_message/grouped_messages.rs"]
mod grouped_messages;
mod playground;
#[path = "../../../../examples/chat_message/received_and_sent.rs"]
mod received_and_sent;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "ChatMessage",
            note: "Made with ChatMessage::new(id). Children are the content of the bubble.",
            rows: &[
                api("actions", &["impl IntoIterator<Item = impl IntoElement>"], None, "Buttons under the bubble, always visible."),
                api("attachments", &["impl IntoIterator<Item = ChatAttachment>"], None, "File rows under the text."),
                api("author", &["impl Into<SharedString>"], None, "Name in the header. Not shown on your own messages."),
                api("child", &["impl IntoElement"], None, "Content of the bubble."),
                api("grouped", &["bool"], Some("false"), "Hides the header."),
                api("own", &["bool"], Some("false"), "Aligns the message to the right."),
                api("status", &["ChatStatus"], None, "Icon of your own message."),
                api("time", &["impl Into<SharedString>"], None, "Time as written."),
                api("time_at", &["i64", "i32", "&App"], None, "Time from Unix seconds and the zone offset in minutes, in the app language."),
            ],
        },
        ApiPart {
            name: "ChatAttachment",
            note: "Made with ChatAttachment::new(name).",
            rows: &[
                api("href", &["impl Into<SharedString>"], None, "Makes the row a link that opens in the browser."),
                api("size", &["impl Into<SharedString>"], None, "Size as written."),
            ],
        },
    ],
    donts: &["Show actions only on hover. People on a phone would not find them."],
    dos: &["Use it inside ChatThread, which groups messages for you.", "Give each action button an accessible name."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/chat_message/received_and_sent.rs"),
            text: "Your own messages sit on the right and can show a status.",
            title: "Received and sent",
            tsx: include_str!("../../../../examples/chat_message/received_and_sent.tsx"),
            view: |_, cx| stateless(received_and_sent::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/chat_message/delivery_status.rs"),
            text: "One check is sent, two are delivered, two in the text colour are read.",
            title: "Delivery status",
            tsx: include_str!("../../../../examples/chat_message/delivery_status.tsx"),
            view: |_, cx| stateless(delivery_status::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/chat_message/grouped_messages.rs"),
            text: "A message that follows one from the same author hides the header.",
            title: "Grouped messages",
            tsx: include_str!("../../../../examples/chat_message/grouped_messages.tsx"),
            view: |_, cx| stateless(grouped_messages::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/chat_message/attachments.rs"),
            text: "File rows go under the text. A row with an address is a link.",
            title: "Attachments",
            tsx: include_str!("../../../../examples/chat_message/attachments.tsx"),
            view: |_, cx| stateless(attachments::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/chat_message/actions_under_a_message.rs"),
            text: "Copy, retry or feedback buttons sit under the bubble.",
            title: "Actions under a message",
            tsx: include_str!("../../../../examples/chat_message/actions_under_a_message.tsx"),
            view: actions_under_a_message::example,
        },
    ],
    instead: &[
        ("ChatThread", "A whole conversation that scrolls."),
        ("Timeline", "Dated events without authors."),
        ("Alert", "A message from the app."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the file links and the action buttons."),
        key(&["Enter", "Space"], "Opens the focused link or presses the button."),
    ],
    mouse: &[],
    name: "chat_message",
    playground: Some(playground::view),
    summary: "One message with its author, time, square bubble, files and status.",
};
