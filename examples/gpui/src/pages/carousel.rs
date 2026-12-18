use gpui::{AnyView, App, Window, div, prelude::*, px, relative};
use grid_gpui::{ActiveTheme, Carousel, StyledExt, tokens};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(render, cx)
}

fn render(_window: &mut Window, cx: &mut App) -> gpui::Div {
    let muted = cx.theme().colors.ink_muted;
    let plans = [("Free", "R$ 0"), ("Pro", "R$ 29"), ("Team", "R$ 79"), ("Business", "R$ 199")];

    div().max_w(px(900.0)).child(
        plans
            .into_iter()
            .fold(
                Carousel::new("plans").label("Plans").slide_width(relative(0.4)),
                |carousel, (name, price)| {
                    carousel.child(
                        div()
                            .flex()
                            .flex_col()
                                            .p(px(24.0))
                            .h(px(120.0))
                            .child(div().text_style(tokens::TEXT_H3).child(name))
                            .child(div().text_style(tokens::TEXT_BODY).text_color(muted).child(format!("{price} per month"))),
                    )
                },
            ),
    )
}
