use gpui::{AnyView, App, Window, div, prelude::*, px, relative};
use grid_gpui::{ActiveTheme, Carousel, StyledExt, tokens};

const PLANS: [(&str, &str); 4] =
    [("Free", "R$ 0"), ("Pro", "R$ 29"), ("Team", "R$ 79"), ("Business", "R$ 199")];

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Widths", view: widths },
];

fn widths(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(
        |_, cx| {
            let muted = cx.theme().colors.ink_muted;

            super::matrix(&["preview"], &["40%", "70%", "100%"], cx, |row, _| {
                let width = [0.4, 0.7, 1.0][row];

                div()
                    .w(px(600.0))
                    .child(PLANS.into_iter().fold(
                        Carousel::new(("widths", row)).label("Plans").slide_width(relative(width)),
                        |carousel, (name, price)| {
                            carousel.child(
                                div()
                                    .flex()
                                    .flex_col()
                                    .p(px(24.0))
                                    .h(px(120.0))
                                    .child(div().text_style(tokens::TEXT_H3).child(name))
                                    .child(
                                        div()
                                            .text_style(tokens::TEXT_BODY)
                                            .text_color(muted)
                                            .child(format!("{price} per month")),
                                    ),
                            )
                        },
                    ))
                    .into_any_element()
            })
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(render, cx)
}

fn render(_window: &mut Window, cx: &mut App) -> gpui::Div {
    let muted = cx.theme().colors.ink_muted;
    let plans = [("Free", "R$ 0"), ("Pro", "R$ 29"), ("Team", "R$ 79"), ("Business", "R$ 199")];

    div().w_full().child(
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
                            .h(px(168.0))
                            .child(div().text_style(tokens::TEXT_H3).child(name))
                            .child(div().text_style(tokens::TEXT_BODY).text_color(muted).child(format!("{price} per month"))),
                    )
                },
            ),
    )
}
