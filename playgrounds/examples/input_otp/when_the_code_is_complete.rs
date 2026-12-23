use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*,
};
use grid_gpui::{InputEvent, InputOtp, InputState, tokens};

struct WhenTheCodeIsComplete {
    code: Entity<InputState>,
    sent: Option<SharedString>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| {
        let code = cx.new(|cx| InputState::new(window, cx));

        cx.subscribe(&code, |view: &mut WhenTheCodeIsComplete, code, event, cx| {
            if *event == InputEvent::Complete {
                view.sent = Some(code.read(cx).value());
                cx.notify();
            }
        })
        .detach();

        WhenTheCodeIsComplete { code, sent: None }
    })
    .into()
}

impl Render for WhenTheCodeIsComplete {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let status = match &self.sent {
            Some(code) => format!("Sent {code}"),
            None => "Waiting for six digits".to_string(),
        };

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .child(InputOtp::new("code", &self.code).label("Verification code"))
            .child(status)
    }
}
