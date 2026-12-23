use gpui::{IntoElement, div, prelude::*};
use grid_gpui::BarChart;

pub fn example() -> impl IntoElement {
    div().w_full().child(
        BarChart::new("orders")
            .categories(["Jan", "Feb", "Mar", "Apr", "May", "Jun"])
            .data([184.0, 212.0, 198.0, 241.0, 269.0, 253.0])
            .label("Orders per month")
            .name("Orders"),
    )
}
