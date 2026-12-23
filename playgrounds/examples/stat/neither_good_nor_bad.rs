use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Stat, StatTrend, Tone};

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(240.0)).child(
        Stat::new("Team members", "24")
            .caption("vs. last month")
            .delta("+3")
            .tone(Tone::Neutral)
            .trend(StatTrend::Up),
    )
}
