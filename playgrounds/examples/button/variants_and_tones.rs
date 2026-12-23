use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{ActionTone, Button, ButtonVariant, tokens};

pub fn example() -> impl IntoElement {
    let neutral = div()
        .flex()
        .gap(tokens::SPACE_3)
        .child(Button::new("primary", "Primary").variant(ButtonVariant::Primary))
        .child(Button::new("secondary", "Secondary"))
        .child(Button::new("ghost", "Ghost").variant(ButtonVariant::Ghost));
    let danger = div()
        .flex()
        .gap(tokens::SPACE_3)
        .child(
            Button::new("danger-primary", "Delete")
                .tone(ActionTone::Danger)
                .variant(ButtonVariant::Primary),
        )
        .child(Button::new("danger-secondary", "Delete").tone(ActionTone::Danger))
        .child(
            Button::new("danger-ghost", "Delete")
                .tone(ActionTone::Danger)
                .variant(ButtonVariant::Ghost),
        );

    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_3)
        .child(neutral)
        .child(danger)
}
