use gpui::{IntoElement, div, prelude::*, px, relative};
use grid_gpui::{Skeleton, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_2)
        .w_full()
        .max_w(px(360.0))
        .child(Skeleton::new().height(px(20.0)).width(px(160.0)))
        .child(Skeleton::new())
        .child(Skeleton::new())
        .child(Skeleton::new().width(relative(0.8)))
}
