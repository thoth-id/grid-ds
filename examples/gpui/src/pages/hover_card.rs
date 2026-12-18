use super::{column, row, still};
use gpui::{AnyView, App, Div, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, Align, Button, ButtonVariant, HoverCard};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
}

fn render(_window: &mut Window, cx: &mut App) -> Div {
    let muted = cx.theme().colors.ink_muted;
    let person = HoverCard::new(
        "person",
        Button::new("person-trigger", "@marina.souza").variant(ButtonVariant::Ghost),
    )
    .child(
        column()
            .gap(px(4.0))
            .child(div().font_weight(gpui::FontWeight::SEMIBOLD).child("Marina Souza"))
            .child(
                div()
                    .text_color(muted)
                    .child("Financeiro, Padaria Estrela. Entrou em março de 2024."),
            ),
    );
    let order = HoverCard::new(
        "order",
        Button::new("order-trigger", "Pedido PED-4821").variant(ButtonVariant::Ghost),
    )
    .align(Align::End)
    .width(px(260.0))
    .child(
        column()
            .child(div().font_weight(gpui::FontWeight::SEMIBOLD).child("R$ 1.280,00"))
            .child(div().text_color(muted).child(
                "Pago em 14 de novembro por Marina Souza. Entrega prevista para 21 de novembro.",
            )),
    );

    row().child(person).child(order)
}
