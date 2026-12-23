use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{BarChart, ChartThreshold, ThresholdTone};

pub fn example() -> impl IntoElement {
    div().w_full().child(
        BarChart::new("goal")
            .categories(["Jan", "Feb", "Mar", "Apr", "May", "Jun"])
            .data([184.0, 212.0, 198.0, 241.0, 269.0, 253.0])
            .label("Orders against the goal")
            .name("Orders")
            .thresholds([ChartThreshold::new(250.0)
                .label("Goal")
                .tone(ThresholdTone::Success)]),
    )
}
