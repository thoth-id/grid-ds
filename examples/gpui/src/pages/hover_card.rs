use super::{column, matrix, row, still};
use gpui::{AnyView, App, Div, Window, div, prelude::*, px};
use grid_gpui::{
    ActiveTheme, Align, Avatar, Badge, Button, ButtonVariant, HoverCard, Link, Tone, tokens,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Align", view: align },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
}

fn render(_window: &mut Window, cx: &mut App) -> Div {
    let muted = cx.theme().colors.ink_muted;
    let person = HoverCard::new("person").trigger(Link::new("person-trigger", "@marina.souza").on_click(|_, _, _| {})).child(
        div()
            .flex()
            .items_start()
            .gap(tokens::SPACE_3)
            .child(Avatar::new().name("Marina Souza"))
            .child(
                column()
                    .flex_1()
                    .min_w_0()
                    .gap(px(4.0))
                    .child(div().font_weight(gpui::FontWeight::SEMIBOLD).child("Marina Souza"))
                    .child(
                        div()
                            .text_color(muted)
                            .child("Finance, Estrela Bakery. Joined March 2024."),
                    )
                    .child(div().flex().mt(px(4.0)).child(Badge::new("Available").tone(Tone::Success).dot(true))),
            ),
    );
    let order = HoverCard::new("order")
    .trigger(Button::new("order-trigger", "Order PED-4821").variant(ButtonVariant::Ghost))
    .default_open(true)
    .align(Align::End)
    .width(px(260.0))
    .child(
        div()
            .child(div().font_weight(gpui::FontWeight::SEMIBOLD).child("R$ 1.280,00"))
            .child(div().text_color(muted).child(
                "Paid on November 14 by Marina Souza. Delivery expected on November 21.",
            )),
    );

    row()
        .child(
            row()
                .gap_0()
                .child(div().child("Reviewed by "))
                .child(person),
        )
        .child(order)
}

fn align(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["start", "end"], &["auto width", "width 280"], cx, |size, column| {
                let card = HoverCard::new(("align", size * 2 + column))
                    .trigger(
                        Button::new(("align-trigger", size * 2 + column), "Order PED-4821")
                            .variant(ButtonVariant::Ghost),
                    )
                .align(if column == 0 { Align::Start } else { Align::End })
                .child(
                    div()
                        .child(div().font_weight(gpui::FontWeight::SEMIBOLD).child("R$ 1.280,00"))
                        .child(div().text_color(cx.theme().colors.ink_muted).child(
                            "Paid on November 14 by Marina Souza. Delivery expected on November 21.",
                        )),
                );

                if size == 1 { card.width(px(280.0)) } else { card }.into_any_element()
            })
        },
        cx,
    )
}
