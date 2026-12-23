use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Button, ChatEntry, ChatThread, ChatThreadEmpty};

// Seconds since the Unix epoch, in UTC.
const MARCH_12: i64 = 1_773_306_720;
// A later day, so the separators show dates and not Today.
const DECEMBER_1: i64 = 1_796_083_200;

struct AnEmptyThread {
    messages: Vec<ChatEntry>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| AnEmptyThread {
        messages: Vec::new(),
    })
    .into()
}

impl Render for AnEmptyThread {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let question = "What is free this week?";
        let ask = Button::new("ask", question).on_click(move |_, _, cx| {
            view.update(cx, |page, cx| {
                page.messages = vec![ChatEntry::new("1", MARCH_12).own(true).text(question)];
                cx.notify();
            })
        });
        let empty = ChatThreadEmpty::new().child("No messages yet.").child(ask);

        div().w_full().max_w(px(560.0)).child(
            ChatThread::new("empty")
                .height(px(240.0))
                .messages(self.messages.clone())
                .now(DECEMBER_1)
                .child(empty),
        )
    }
}
