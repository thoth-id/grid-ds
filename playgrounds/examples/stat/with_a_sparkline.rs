use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Sparkline, Stat, StatTrend};

const ORDERS: [f64; 10] = [41.0, 44.0, 39.0, 47.0, 45.0, 48.0, 46.0, 50.0, 49.0, 52.0];

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(240.0)).child(
        Stat::new("Orders", "1,482")
            .caption("vs. last 30 days")
            .delta("+3.1%")
            .sparkline(Sparkline::new("orders").data(ORDERS).label("Orders"))
            .trend(StatTrend::Up),
    )
}
