use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Task, Window,
    div, prelude::*, px,
};
use grid_gpui::{ChatComposer, ChatEntry, ChatThread, ChatThreadFooter, InputState};
use std::time::Duration;

// Seconds since the Unix epoch, in UTC.
const MARCH_12: i64 = 1_773_306_720;
// A later day, so the separators show dates and not Today.
const DECEMBER_1: i64 = 1_796_083_200;

struct SendAndReply {
    draft: Entity<InputState>,
    messages: Vec<ChatEntry>,
    // Dropping the task cancels the reply.
    reply: Option<Task<()>>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let draft = cx.new(|cx| InputState::multi_line(window, cx));

    cx.new(|_| SendAndReply {
        draft,
        messages: vec![
            ChatEntry::new("1", MARCH_12)
                .author("Assistant")
                .text("How can I help?"),
        ],
        reply: None,
    })
    .into()
}

impl SendAndReply {
    fn add(&mut self, text: SharedString, own: bool) {
        let id = (self.messages.len() + 1).to_string();
        let author = if own { "You" } else { "Assistant" };

        self.messages.push(
            ChatEntry::new(id, MARCH_12 + 60)
                .author(author)
                .own(own)
                .text(text),
        );
    }

    fn send(&mut self, text: SharedString, cx: &mut Context<Self>) {
        self.add(text, true);
        self.reply = Some(cx.spawn(async move |page, cx| {
            cx.background_executor()
                .timer(Duration::from_millis(1200))
                .await;

            // The view may be gone.
            let _ = page.update(cx, |page, cx| {
                page.add("Done. I booked it for you.".into(), false);
                page.reply = None;
                cx.notify();
            });
        }));
        cx.notify();
    }
}

impl Render for SendAndReply {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let mut thread = ChatThread::new("reply")
            .height(px(240.0))
            .messages(self.messages.clone())
            .now(DECEMBER_1);

        if self.reply.is_some() {
            thread = thread.child(ChatThreadFooter::new(|_, _| {
                div().child("Assistant is typing").into_any_element()
            }));
        }

        div()
            .w_full()
            .max_w(px(560.0))
            .child(thread)
            .child(
                ChatComposer::new("reply-composer", &self.draft).on_send(move |text, _, cx| {
                    view.update(cx, |page, cx| page.send(text, cx))
                }),
            )
    }
}
