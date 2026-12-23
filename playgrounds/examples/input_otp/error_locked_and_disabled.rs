use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*,
};
use grid_gpui::{InputOtp, InputState, tokens};

struct ErrorLockedAndDisabled {
    expired: Entity<InputState>,
    locked: Entity<InputState>,
    disabled: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| ErrorLockedAndDisabled {
        expired: cx.new(|cx| InputState::new(window, cx).with_value("120394", window, cx)),
        locked: cx.new(|cx| InputState::new(window, cx).with_value("582104", window, cx)),
        disabled: cx.new(|cx| InputState::new(window, cx)),
    })
    .into()
}

impl Render for ErrorLockedAndDisabled {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .child(
                InputOtp::new("expired", &self.expired)
                    .label("Code")
                    .error("This code expired."),
            )
            .child(
                InputOtp::new("locked", &self.locked)
                    .label("Locked code")
                    .locked(true),
            )
            .child(
                InputOtp::new("disabled", &self.disabled)
                    .label("Disabled code")
                    .disabled(true),
            )
    }
}
