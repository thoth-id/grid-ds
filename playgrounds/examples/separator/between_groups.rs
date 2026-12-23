use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Separator, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_4)
        .w_full()
        .max_w(px(360.0))
        .child("Signed in as ana@acme.com")
        .child(Separator::new())
        .child("Plan renews on 1 January")
}
