use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{InputMask, InputState, MaskDefinition, tokens};

struct AOneOffMask {
    birth: Entity<InputState>,
    order: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| AOneOffMask {
        birth: cx.new(|cx| InputState::new(window, cx)),
        order: cx.new(|cx| InputState::new(window, cx)),
    })
    .into()
}

impl Render for AOneOffMask {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputMask::new("birth", &self.birth, "00/00/0000")
                    .label("Birth date")
                    .placeholder("dd/mm/yyyy"),
            )
            .child(
                InputMask::new(
                    "order",
                    &self.order,
                    MaskDefinition::new("AA-000000").uppercase(true),
                )
                .label("Order code"),
            )
    }
}
