use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{StyledExt, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_3)
        .w_full()
        .max_w(px(560.0))
        .child(
            div()
                .text_style(tokens::TEXT_DISPLAY)
                .child("Ship on Friday"),
        )
        .child("Deploys with one command and rollbacks with another.")
}
