use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::Sparkline;

pub fn example() -> impl IntoElement {
    div().w(px(280.0)).child(
        Sparkline::new("orders")
            .data([18.0, 22.0, 21.0, 27.0, 31.0, 29.0, 36.0, 41.0])
            .label("Orders")
            .show_last(true),
    )
}
