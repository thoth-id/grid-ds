use gpui::{App, IntoElement, RenderOnce, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, Align, Anchor, AnchorSide, Button, tokens};

#[derive(IntoElement)]
struct Panel(&'static str);

impl RenderOnce for Panel {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let colors = &cx.theme().colors;

        div()
            .w(px(160.0))
            .p(tokens::SPACE_3)
            .border_1()
            .border_color(colors.line_strong)
            .bg(colors.bg)
            .child(self.0)
    }
}

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .flex_wrap()
        .gap(tokens::SPACE_3)
        .child(
            Anchor::new("right")
                .side(AnchorSide::Right)
                .label("To the right")
                .trigger(Button::new("right-trigger", "Opens to the right"))
                .child(Panel("Lined up with the top of the trigger.")),
        )
        .child(
            Anchor::new("above")
                .side(AnchorSide::Top)
                .align(Align::End)
                .offset(px(12.0))
                .label("Above")
                .trigger(Button::new("above-trigger", "Opens above"))
                .child(Panel("Lined up with the right edge, 12px away.")),
        )
}
