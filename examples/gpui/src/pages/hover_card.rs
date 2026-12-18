use super::{column, row, still};
use gpui::{AnyView, App, Div, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, Align, Avatar, Badge, Button, ButtonVariant, HoverCard, Link, Tone};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
}

fn render(_window: &mut Window, cx: &mut App) -> Div {
    let muted = cx.theme().colors.ink_muted;
    let person = HoverCard::new("person", Link::new("person-trigger", "@marina.souza").on_click(|_, _, _| {})).child(
        row()
            .items_start()
            .child(Avatar::new().name("Marina Souza"))
            .child(
                column()
                    .gap(px(4.0))
                    .child(div().font_weight(gpui::FontWeight::SEMIBOLD).child("Marina Souza"))
                    .child(
                        div()
                            .text_color(muted)
                            .child("Finance, Estrela Bakery. Joined March 2024."),
                    )
                    .child(div().mt(px(4.0)).child(Badge::new("Available").tone(Tone::Success).dot(true))),
            ),
    );
    let order = HoverCard::new(
        "order",
        Button::new("order-trigger", "Order PED-4821").variant(ButtonVariant::Ghost),
    )
    .default_open(true)
    .align(Align::End)
    .width(px(260.0))
    .child(
        column()
            .child(div().font_weight(gpui::FontWeight::SEMIBOLD).child("R$ 1.280,00"))
            .child(div().text_color(muted).child(
                "Paid on November 14 by Marina Souza. Delivery expected on November 21.",
            )),
    );

    row()
        .child(
            row()
                .gap(px(4.0))
                .child(div().child("Reviewed by"))
                .child(person),
        )
        .child(order)
}
