use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{ButtonVariant, ChatMessage, IconButton, IconName, Size, tokens};

struct ActionsUnderAMessage {
    last: &'static str,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ActionsUnderAMessage { last: "nothing" }).into()
}

impl Render for ActionsUnderAMessage {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let action = |id: &'static str, label: &'static str, icon, name: &'static str| {
            let view = view.clone();

            IconButton::new(id, label, icon)
                .variant(ButtonVariant::Ghost)
                .size(Size::Sm)
                .on_click(move |_, _, cx| {
                    view.update(cx, |page, cx| {
                        page.last = name;
                        cx.notify();
                    })
                })
        };
        let message = ChatMessage::new("answer")
            .author("Assistant")
            .time("9:12 AM")
            .child("Your next free slot is Thursday at 2 PM.")
            .actions([
                action("copy", "Copy answer", IconName::ContentCopy, "Copy"),
                action("retry", "Try again", IconName::Refresh, "Try again"),
            ]);

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .max_w(px(480.0))
            .child(message)
            .child(format!("Last action: {}", self.last))
    }
}
