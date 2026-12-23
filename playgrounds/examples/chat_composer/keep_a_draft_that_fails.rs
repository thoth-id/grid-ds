use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{ChatComposer, InputState, tokens};

struct KeepADraftThatFails {
    attempts: usize,
    draft: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let draft = cx.new(|cx| {
        InputState::multi_line(window, cx).with_value("See you at 10.", window, cx)
    });

    cx.new(|_| KeepADraftThatFails { attempts: 0, draft }).into()
}

impl Render for KeepADraftThatFails {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let draft = self.draft.clone();
        let composer = ChatComposer::new("draft", &self.draft).on_send(move |text, window, cx| {
            let attempts = view.update(cx, |page, cx| {
                page.attempts += 1;
                cx.notify();
                page.attempts
            });

            // The box is cleared before on_send, so put the text back when sending fails.
            if attempts == 1 {
                draft.update(cx, |draft, cx| draft.set_value(text, window, cx));
            }
        });
        let status = match self.attempts {
            0 => "Press send.",
            1 => "Not sent. Your text is still here.",
            _ => "Sent.",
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
