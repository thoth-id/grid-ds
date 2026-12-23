use gpui::{App, IntoElement, RenderOnce, Window, div, prelude::*, px};
use grid_gpui::{
    ActiveTheme, Align, Anchor, AnchorMode, AnchorSide, Button, ButtonVariant, IconName, tokens,
};

#[derive(IntoElement)]
struct Hint;

impl RenderOnce for Hint {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = &cx.theme().colors;

        div()
            .w(px(220.0))
            .p(tokens::SPACE_3)
            .border_1()
            .border_color(colors.line_strong)
            .bg(colors.bg)
            .child("Free for orders over R$ 200,00 in São Paulo.")
    }
}

pub fn example() -> impl IntoElement {
    Anchor::new("fee")
        .align(Align::Center)
        .mode(AnchorMode::Hover)
        .side(AnchorSide::Top)
        .trigger(
            Button::new("fee-trigger", "Delivery fee")
                .icon(IconName::Info)
                .variant(ButtonVariant::Ghost),
        )
        .child(Hint)
}
