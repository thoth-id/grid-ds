use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{ButtonVariant, ChatComposer, IconButton, IconName, InputState, tokens};

struct ACustomAction {
    draft: Entity<InputState>,
    replying: bool,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let draft = cx.new(|cx| InputState::multi_line(window, cx));

    cx.new(|_| ACustomAction {
        draft,
        replying: false,
    })
    .into()
}

impl Render for ACustomAction {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (send, stop) = (cx.entity(), cx.entity());
        let replying = self.replying;
        let composer = ChatComposer::new("action", &self.draft)
            .on_send(move |_, _, cx| {
                send.update(cx, |page, cx| {
                    page.replying = true;
                    cx.notify();
                })
            })
            .action(move |context, _, _| {
                if replying {
                    IconButton::new("stop", "Stop", IconName::Stop).on_click(move |_, _, cx| {
                        stop.update(cx, |page, cx| {
                            page.replying = false;
                            cx.notify();
                        })
                    })
                } else {
                    IconButton::new("send-reply", "Send", IconName::Send)
                        .variant(ButtonVariant::Primary)
                        .disabled(context.empty)
                        .on_click(move |_, window, cx| context.send(window, cx))
                }
            });
        let status = if replying {
            "Replying. Press Stop."
        } else {
            "Type and send."
        };

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .max_w(px(480.0))
            .child(composer)
            .child(status)
    }
}
