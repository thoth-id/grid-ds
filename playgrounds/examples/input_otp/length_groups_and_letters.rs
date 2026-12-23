use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*,
};
use grid_gpui::{InputOtp, InputState, OtpPattern, tokens};

struct LengthGroupsAndLetters {
    pin: Entity<InputState>,
    grouped: Entity<InputState>,
    invite: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| LengthGroupsAndLetters {
        pin: cx.new(|cx| InputState::new(window, cx).with_value("48", window, cx)),
        grouped: cx.new(|cx| InputState::new(window, cx).with_value("123456", window, cx)),
        invite: cx.new(|cx| InputState::new(window, cx).with_value("A1B2", window, cx)),
    })
    .into()
}

impl Render for LengthGroupsAndLetters {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .child(InputOtp::new("pin", &self.pin).label("PIN").length(4))
            .child(
                InputOtp::new("grouped", &self.grouped)
                    .label("Grouped code")
                    .group_size(3),
            )
            .child(
                InputOtp::new("invite", &self.invite)
                    .label("Invite code")
                    .pattern(OtpPattern::Alphanumeric),
            )
    }
}
