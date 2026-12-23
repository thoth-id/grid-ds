use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Align, Button, ButtonVariant, HoverCard, tokens};
use std::time::Duration;

pub fn example() -> impl IntoElement {
    HoverCard::new("order")
        .align(Align::End)
        .open_delay(Duration::from_millis(200))
        .width(px(260.0))
        .trigger(Button::new("order-link", "Order PED-4821").variant(ButtonVariant::Ghost))
        .child(
            div()
                .flex()
                .flex_col()
                .gap(tokens::SPACE_2)
                .child("R$ 1.280,00")
                .child("Paid on November 14 by Marina Souza. Delivery on November 21."),
        )
}
