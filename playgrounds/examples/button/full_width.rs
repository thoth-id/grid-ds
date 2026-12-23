use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Button, ButtonVariant, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_2)
        .w(px(280.0))
        .child(
            Button::new("allow", "Allow")
                .block(true)
                .variant(ButtonVariant::Primary),
        )
        .child(Button::new("deny", "Deny").block(true))
}
