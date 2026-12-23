use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{InputNumber, InputState, tokens};

struct AQuantity {
    quantity: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let quantity = cx.new(|cx| InputState::new(window, cx));
    quantity.update(cx, |state, cx| state.set_number(Some(2.0), window, cx));

    cx.new(|_| AQuantity { quantity }).into()
}

impl Render for AQuantity {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputNumber::new("quantity", &self.quantity)
                    .label("Quantity")
                    .min(1.0)
                    .max(10.0),
            )
    }
}
