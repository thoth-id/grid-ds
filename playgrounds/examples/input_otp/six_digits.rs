use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window};
use grid_gpui::{InputOtp, InputState};

struct SixDigits {
    code: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| SixDigits {
        code: cx.new(|cx| InputState::new(window, cx)),
    })
    .into()
}

impl Render for SixDigits {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        InputOtp::new("code", &self.code)
            .label("Verification code")
            .hint("Sent to your phone.")
    }
}
