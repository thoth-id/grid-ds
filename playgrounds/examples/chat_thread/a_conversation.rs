use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{ChatAttachment, ChatEntry, ChatStatus, ChatThread};

// Seconds since the Unix epoch, in UTC.
const MARCH_11: i64 = 1_773_247_200;
const MARCH_12: i64 = 1_773_306_720;
// A later day, so the separators show dates and not Today.
const DECEMBER_1: i64 = 1_796_083_200;

pub fn example() -> impl IntoElement {
    let messages = vec![
        ChatEntry::new("1", MARCH_11)
            .author("Camila Rocha")
            .text("Is Thursday still good?"),
        ChatEntry::new("2", MARCH_11 + 120)
            .author("Camila Rocha")
            .text("I can also do Friday."),
        ChatEntry::new("3", MARCH_12)
            .own(true)
            .status(ChatStatus::Read)
            .text("Thursday at 10 is great."),
        ChatEntry::new("4", MARCH_12 + 480)
            .attachments([ChatAttachment::new("budget.pdf").size("184 KB")])
            .author("Camila Rocha")
            .text("Here is the budget."),
    ];

    div().w_full().max_w(px(560.0)).child(
        ChatThread::new("conversation")
            .height(px(440.0))
            .label("Chat with Camila")
            .messages(messages)
            .now(DECEMBER_1),
    )
}
