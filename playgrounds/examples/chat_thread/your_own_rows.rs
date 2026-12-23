use gpui::{
    AnyView, App, AppContext, Context, FontWeight, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{ButtonVariant, ChatEntry, ChatMessage, ChatThread, IconButton, IconName, Size, tokens};

// Seconds since the Unix epoch, in UTC.
const MARCH_12: i64 = 1_773_306_720;
// A later day, so the separators show dates and not Today.
const DECEMBER_1: i64 = 1_796_083_200;

struct YourOwnRows {
    copied: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| YourOwnRows {
        copied: "nothing".into(),
    })
    .into()
}

impl Render for YourOwnRows {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let slots = ["Thursday 2 PM", "Friday 9 AM"];
        let messages = vec![
            ChatEntry::new("0", MARCH_12).author("Assistant"),
            ChatEntry::new("1", MARCH_12 + 60).author("Assistant"),
        ];
        let thread = ChatThread::new("rows")
            .height(px(240.0))
            .messages(messages)
            .now(DECEMBER_1)
            .render_message(move |_, row, _, _| {
                let slot = slots[row.index];
                let view = view.clone();
                let copy = IconButton::new(("copy", row.index), format!("Copy {slot}"), IconName::ContentCopy)
                    .variant(ButtonVariant::Ghost)
                    .size(Size::Sm)
                    .on_click(move |_, _, cx| {
                        view.update(cx, |page, cx| {
                            page.copied = slot.into();
                            cx.notify();
                        })
                    });

                ChatMessage::new(("slot", row.index))
                    .author("Assistant")
                    .grouped(row.grouped)
                    .time(row.time.clone())
                    .child(
                        div()
                            .flex()
                            .gap(tokens::SPACE_1)
                            .child("Free slot:")
                            .child(div().font_weight(FontWeight::SEMIBOLD).child(slot)),
                    )
                    .actions([copy])
                    .into_any_element()
            });

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .max_w(px(560.0))
            .child(thread)
            .child(format!("Copied: {}", self.copied))
    }
}
