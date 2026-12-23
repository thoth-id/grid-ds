use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Progress, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_2)
        .w_full()
        .max_w(px(360.0))
        .child("Syncing your data")
        .child(Progress::new("sync").label("Syncing your data"))
}
