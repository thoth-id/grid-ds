use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{InputNumber, InputState, tokens};

struct Units {
    timeout: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let timeout = cx.new(|cx| InputState::new(window, cx));
    timeout.update(cx, |state, cx| state.set_number(Some(30.0), window, cx));

    cx.new(|_| Units { timeout }).into()
}

impl Render for Units {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputNumber::new("timeout", &self.timeout)
                    .label("Timeout")
                    .min(0.0)
                    .step(5.0)
                    .suffix("seconds"),
            )
    }
}
