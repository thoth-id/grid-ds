use gpui::{IntoElement, div, prelude::*, px, relative};
use grid_gpui::{Skeleton, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .gap(tokens::SPACE_3)
        .w_full()
        .max_w(px(360.0))
        .child(div().child(Skeleton::new().height(px(32.0)).width(px(32.0))))
        .child(
            div()
                .flex()
                .flex_col()
                .flex_1()
                .gap(tokens::SPACE_1)
                .child(Skeleton::new().height(px(14.0)).width(relative(0.6)))
                .child(Skeleton::new().height(px(14.0)).width(relative(0.4))),
        )
}
