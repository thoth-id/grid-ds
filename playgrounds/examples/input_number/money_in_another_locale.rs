use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{InputNumber, InputState, Language, tokens};

struct MoneyInAnotherLocale {
    price: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let price = cx.new(|cx| InputState::new(window, cx));
    price.update(cx, |state, cx| state.set_number(Some(1234.5), window, cx));

    cx.new(|_| MoneyInAnotherLocale { price }).into()
}

impl Render for MoneyInAnotherLocale {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputNumber::new("price", &self.price)
                    .label("Price")
                    .locale(Language::PtBr)
                    .min(0.0)
                    .precision(2)
                    .prefix("R$")
                    .step(0.5),
            )
    }
}
