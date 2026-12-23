use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{InputSwitch, tokens};

struct LockedAndDisabled;

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| LockedAndDisabled).into()
}

impl Render for LockedAndDisabled {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputSwitch::new("locked")
                    .label("Locked")
                    .checked(true)
                    .locked(true),
            )
            .child(
                InputSwitch::new("disabled")
                    .label("Disabled")
                    .checked(true)
                    .disabled(true),
            )
    }
}
