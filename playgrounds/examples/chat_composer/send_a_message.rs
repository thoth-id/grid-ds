use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div, prelude::*, px};
use grid_gpui::{ChatComposer, InputState, tokens};

struct SendAMessage {
    draft: Entity<InputState>,
    sent: SharedString,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let draft = cx.new(|cx| InputState::multi_line(window, cx));

    cx.new(|_| SendAMessage {
        draft,
        sent: "nothing".into(),
    })
    .into()
}

impl Render for SendAMessage {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let composer = ChatComposer::new("send", &self.draft).on_send(move |text, _, cx| {
            view.update(cx, |page, cx| {
                page.sent = text;
                cx.notify();
            })
        });

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .max_w(px(480.0))
            .child(composer)
            .child(format!("Sent: {}", self.sent))
    }
}
