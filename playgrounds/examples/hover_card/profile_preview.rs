use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{Avatar, Badge, Button, ButtonVariant, HoverCard, Tone, tokens};

pub fn example() -> impl IntoElement {
    let details = div()
        .flex()
        .flex_col()
        .flex_1()
        .items_start()
        .gap(tokens::SPACE_2)
        .child("Marina Souza")
        .child("Finance, Estrela Bakery. Joined March 2024.")
        .child(Badge::new("Available").dot(true).tone(Tone::Success));

    HoverCard::new("profile")
        .trigger(Button::new("profile-link", "@marina.souza").variant(ButtonVariant::Ghost))
        .child(
            div()
                .flex()
                .gap(tokens::SPACE_3)
                .child(Avatar::new().name("Marina Souza"))
                .child(details),
        )
}
