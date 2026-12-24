use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Group, GroupLayout, Stat, StatGood, StatTrend};

pub fn example() -> impl IntoElement {
    div().w_full().child(
        Group::new("directions")
            .layout(GroupLayout::Grid)
            .min_width(px(160.0))
            .child(
                Stat::new("Revenue", "R$ 248,310")
                    .caption("vs. last 30 days")
                    .delta("+12.4%")
                    .trend(StatTrend::Up),
            )
            .child(
                Stat::new("Refund rate", "2.3%")
                    .caption("vs. last 30 days")
                    .delta("+0.2 p.p.")
                    .good(StatGood::Down)
                    .trend(StatTrend::Up),
            )
            .child(
                Stat::new("Delivery time", "3.2 days")
                    .caption("vs. last 30 days")
                    .delta("-0.4 day")
                    .good(StatGood::Down)
                    .trend(StatTrend::Down),
            ),
    )
}
