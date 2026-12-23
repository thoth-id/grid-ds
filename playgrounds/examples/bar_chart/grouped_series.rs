use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{BarChart, BarSeries};

pub fn example() -> impl IntoElement {
    div().w_full().child(
        BarChart::new("years")
            .categories(["Jan", "Feb", "Mar", "Apr", "May", "Jun"])
            .label("Orders per month, two years")
            .series([
                BarSeries::new("2026", [184.0, 212.0, 198.0, 241.0, 269.0, 253.0]),
                BarSeries::new("2025", [150.0, 171.0, 180.0, 196.0, 224.0, 219.0]),
            ]),
    )
}
