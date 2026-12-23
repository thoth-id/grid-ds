use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Sparkline, tokens};

const ORDERS: [f64; 8] = [18.0, 22.0, 21.0, 27.0, 31.0, 29.0, 36.0, 41.0];

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_4)
        .w(px(280.0))
        .child(
            Sparkline::new("short")
                .data(ORDERS)
                .height(24.0)
                .label("Orders, 24px"),
        )
        .child(Sparkline::new("default").data(ORDERS).label("Orders, 32px"))
        .child(
            Sparkline::new("tall")
                .data(ORDERS)
                .height(48.0)
                .label("Orders, 48px"),
        )
}
