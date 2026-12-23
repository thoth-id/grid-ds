use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{InputNumber, InputState, Size, tokens};

struct Sizes {
    small: Entity<InputState>,
    medium: Entity<InputState>,
    large: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let small = cx.new(|cx| InputState::new(window, cx));
    let medium = cx.new(|cx| InputState::new(window, cx));
    let large = cx.new(|cx| InputState::new(window, cx));
    small.update(cx, |state, cx| state.set_number(Some(1.0), window, cx));
    medium.update(cx, |state, cx| state.set_number(Some(2.0), window, cx));
    large.update(cx, |state, cx| state.set_number(Some(3.0), window, cx));

    cx.new(|_| Sizes {
        small,
        medium,
        large,
    })
    .into()
}

impl Render for Sizes {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputNumber::new("small", &self.small)
                    .aria_label("Small")
                    .size(Size::Sm),
            )
            .child(
                InputNumber::new("medium", &self.medium)
                    .aria_label("Medium")
                    .size(Size::Md),
            )
            .child(
                InputNumber::new("large", &self.large)
                    .aria_label("Large")
                    .size(Size::Lg),
            )
    }
}
