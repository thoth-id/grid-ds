use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{ChatAttachment, ChatMessage};

pub fn example() -> impl IntoElement {
    div().flex().flex_col().w_full().max_w(px(480.0)).child(
        ChatMessage::new("files")
            .attachments([
                ChatAttachment::new("budget.pdf")
                    .href("https://example.com/budget.pdf")
                    .size("184 KB"),
                ChatAttachment::new("x-ray.png").size("1.2 MB"),
            ])
            .author("Camila Rocha")
            .time("9:12 AM")
            .child("Here are the files."),
    )
}
