use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Code, Kbd, Link, tokens};

pub fn example() -> impl IntoElement {
    let line = || div().flex().items_center().gap(tokens::SPACE_1);

    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_3)
        .w_full()
        .max_w(px(480.0))
        .child(
            line()
                .child("Read the")
                .child(
                    div()
                        .flex()
                        .child(Link::new("guide", "setup guide").href("https://example.com"))
                        .child("."),
                ),
        )
        .child(
            line()
                .child("Set the key in")
                .child(div().flex().child(Code::new("BILLING_KEY")).child(".")),
        )
        .child(
            line()
                .child("Press")
                .child(Kbd::new("Ctrl"))
                .child(Kbd::new("K"))
                .child("to search."),
        )
}
