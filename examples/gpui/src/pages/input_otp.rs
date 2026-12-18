use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window};
use grid_gpui::{InputOtp, InputState};

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page::new(window, cx)).into()
}

struct Page {
    code: Entity<InputState>,
}

impl Page {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        Self {
            code: cx.new(|cx| InputState::new(window, cx).with_value("482", window, cx)),
        }
    }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        InputOtp::new("code", &self.code)
            .label("Verification code")
            .length(6)
            .group_size(3)
            .hint("Sent to (11) 9••••-4417")
    }
}
