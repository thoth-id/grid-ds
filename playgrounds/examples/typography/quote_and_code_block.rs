use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Prose, Quote, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_4)
        .w_full()
        .max_w(px(480.0))
        .child(Quote::new("Make it work, make it right, make it fast."))
        .child(Prose::new("install").pre("pnpm add @thoth-dev/grid-ds"))
}
