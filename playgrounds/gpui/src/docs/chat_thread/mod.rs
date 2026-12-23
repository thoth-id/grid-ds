#[path = "../../../../examples/chat_thread/a_conversation.rs"]
mod a_conversation;
#[path = "../../../../examples/chat_thread/an_empty_thread.rs"]
mod an_empty_thread;
mod playground;
#[path = "../../../../examples/chat_thread/send_and_reply.rs"]
mod send_and_reply;
#[path = "../../../../examples/chat_thread/your_own_rows.rs"]
mod your_own_rows;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "ChatThread",
            note: "Made with ChatThread::new(id). Only the messages in view are built.",
            rows: &[
                api("announce", &["Fn(&ChatEntry) -> Option<Announcement>"], None, "What a screen reader hears for a new message of someone else."),
                api("child", &["ChatThreadFooter", "ChatThreadEmpty"], None, "Adds a part."),
                api("height", &["Pixels"], Some("360px"), "Height of the scrolling area."),
                api("label", &["impl Into<SharedString>"], Some("\"Messages\""), "Accessible name of the thread."),
                api("max_width", &["Pixels"], None, "Widest the centred column gets."),
                api("messages", &["impl Into<Rc<[ChatEntry]>>"], None, "The conversation, oldest first."),
                api("now", &["i64"], Some("system clock"), "Current Unix time, for Today and Yesterday."),
                api("render_message", &["Fn(&ChatEntry, &ChatRow, &mut Window, &mut App) -> AnyElement"], None, "Draws each row yourself."),
                api("utc_offset", &["i32"], Some("0"), "Time zone offset from UTC in minutes."),
            ],
        },
        ApiPart {
            name: "ChatEntry",
            note: "Made with ChatEntry::new(id, unix_seconds). Only its id can be read back, so render_message keeps its own data.",
            rows: &[
                api("attachments", &["impl IntoIterator<Item = ChatAttachment>"], None, "File rows."),
                api("author", &["impl Into<SharedString>"], None, "Name in the header."),
                api("own", &["bool"], Some("false"), "Your own message."),
                api("status", &["ChatStatus"], None, "Icon of your own message."),
                api("text", &["impl Into<SharedString>"], None, "The message. Optional with render_message."),
                api("id", &["&self -> &SharedString"], None, "Reads the id."),
            ],
        },
        ApiPart {
            name: "ChatThreadFooter and ChatThreadEmpty",
            note: "ChatThreadFooter::new takes a function that draws the row. ChatThreadEmpty takes children.",
            rows: &[
                api("child", &["impl IntoElement"], None, "Content of ChatThreadEmpty."),
            ],
        },
        ApiPart {
            name: "Announcement",
            note: "What the announce function returns.",
            rows: &[
                api("polite", &["impl Into<SharedString>"], None, "Read when the screen reader is free."),
                api("assertive", &["impl Into<SharedString>"], None, "Interrupts what is being read."),
            ],
        },
        ApiPart {
            name: "ChatRow",
            note: "What render_message receives. Read its fields.",
            rows: &[
                api("grouped", &["bool"], None, "Follows a message of the same author within 5 minutes."),
                api("index", &["usize"], None, "Position in messages."),
                api("new_day", &["bool"], None, "A day separator was drawn above it."),
                api("time", &["SharedString"], None, "The time, written in the app language."),
            ],
        },
    ],
    donts: &["Put a typing indicator in messages. Use ChatThreadFooter."],
    dos: &["Put a composer under it.", "Announce errors with Announcement::assertive."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/chat_thread/a_conversation.rs"),
            text: "Days get a separator. Messages of one author within 5 minutes share a header.",
            title: "A conversation",
            tsx: include_str!("../../../../examples/chat_thread/a_conversation.tsx"),
            view: |_, cx| stateless(a_conversation::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/chat_thread/send_and_reply.rs"),
            text: "Your message scrolls into view. The footer shows that a reply is coming.",
            title: "Send and reply",
            tsx: include_str!("../../../../examples/chat_thread/send_and_reply.tsx"),
            view: send_and_reply::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/chat_thread/an_empty_thread.rs"),
            text: "Offer a first question while there are no messages.",
            title: "An empty thread",
            tsx: include_str!("../../../../examples/chat_thread/an_empty_thread.tsx"),
            view: an_empty_thread::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/chat_thread/your_own_rows.rs"),
            text: "render_message draws each row. Day separators and scrolling stay.",
            title: "Your own rows",
            tsx: include_str!("../../../../examples/chat_thread/your_own_rows.tsx"),
            view: your_own_rows::example,
        },
    ],
    instead: &[
        ("ChatMessage", "A single message."),
        ("Timeline", "Dated events without authors."),
        ("LogView", "A stream of machine lines."),
    ],
    keyboard: &[
        key(&["Tab"], "Focuses the thread, then what is inside it."),
        key(&["Up", "Down"], "Scrolls the focused thread."),
        key(&["PageUp", "PageDown"], "Scrolls one page."),
        key(&["Home", "End"], "Goes to the first or the last message."),
    ],
    mouse: &[],
    name: "chat_thread",
    playground: Some(playground::view),
    summary: "A conversation that scrolls, with day separators and grouped messages.",
};
