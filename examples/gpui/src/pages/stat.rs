use super::still;
use gpui::{AnyView, App, Window, div, prelude::*, px};
use grid_gpui::{CardGrid, Sparkline, Stat, StatGood, StatTrend};

fn spark(label: &'static str, data: [f64; 10]) -> Sparkline {
    Sparkline::new(label).label(label).data(data).height(32.0)
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            div().child(CardGrid::new("kpi")
                .min_width(px(430.0))
                .child(
                    Stat::new("Revenue", "R$ 248,310")
                        .delta("+12.4%")
                        .trend(StatTrend::Up)
                        .caption("vs. last 30 days")
                        .sparkline(spark("Revenue", [6.1, 6.8, 6.4, 7.2, 7.9, 7.5, 8.3, 8.1, 8.9, 9.4])),
                )
                .child(
                    Stat::new("Orders", "1,482")
                        .delta("+3.1%")
                        .trend(StatTrend::Up)
                        .caption("vs. last 30 days")
                        .sparkline(spark("Orders", [41.0, 44.0, 39.0, 47.0, 45.0, 48.0, 46.0, 50.0, 49.0, 52.0])),
                )
                .child(
                    Stat::new("Refund rate", "2.3%")
                        .delta("+0.2 p.p.")
                        .trend(StatTrend::Up)
                        .good(StatGood::Down)
                        .caption("vs. last 30 days")
                        .sparkline(spark("Refund rate", [2.0, 2.1, 2.1, 2.2, 2.1, 2.3, 2.2, 2.4, 2.2, 2.3])),
                )
                .child(
                    Stat::new("Delivery time", "3.2 days")
                        .delta("-0.4 day")
                        .trend(StatTrend::Down)
                        .good(StatGood::Down)
                        .caption("best of the series")
                        .sparkline(spark("Delivery time", [4.1, 3.9, 3.8, 3.6, 3.7, 3.5, 3.4, 3.5, 3.3, 3.2])),
                ))
        },
        cx,
    )
}
