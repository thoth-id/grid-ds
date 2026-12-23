use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{Input, InputState, tokens};

struct PrefixAndSuffix {
    price: Entity<InputState>,
    website: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let price = cx.new(|cx| InputState::new(window, cx).with_value("29.00", window, cx));
    let website = cx.new(|cx| InputState::new(window, cx));

    cx.new(|_| PrefixAndSuffix { price, website }).into()
}

impl Render for PrefixAndSuffix {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                Input::new("price", &self.price)
                    .label("Price")
                    .prefix("R$")
                    .suffix("per month"),
            )
            .child(
                Input::new("website", &self.website)
                    .label("Website")
                    .prefix("https://")
                    .placeholder("acme.com"),
            )
    }
}
