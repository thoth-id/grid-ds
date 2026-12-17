use gpui::{AnyView, App, FontWeight, Window, div, prelude::*, px, relative};
use grid_gpui::{ActiveTheme, Carousel};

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
                            .gap(px(8.0))
                            .p(px(24.0))
                            .h(px(120.0))
                            .child(div().text_size(px(14.0)).font_weight(FontWeight::SEMIBOLD).child(name))
                            .child(div().text_color(muted).text_size(px(12.0)).child(format!("{price} per month"))),
                    )
                },
            ),
    )
}
