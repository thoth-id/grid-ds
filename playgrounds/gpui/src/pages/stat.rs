use super::{matrix, still};
use gpui::{AnyElement, AnyView, App, Window, div, prelude::*, px};
use grid_gpui::{Group, GroupLayout, Sparkline, Stat, StatGood, StatTrend, Tone};

fn spark(label: &'static str, data: [f64; 10]) -> Sparkline {
    Sparkline::new(label).label(label).data(data).height(32.0)
}

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Trends", view: trends },
    super::Tab { label: "Tones", view: tones },
];

fn tile(stat: Stat) -> AnyElement {
    div().w(px(200.0)).child(stat).into_any_element()
}

fn revenue() -> Stat {
    Stat::new("Revenue", "R$ 248,310").caption("vs. last 30 days")
}

fn trends(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["up", "down", "flat"], &["good: up", "good: down"], cx, |row, column| {
                let (trend, delta) = [
                    (StatTrend::Up, "+12.4%"),
                    (StatTrend::Down, "-3.1%"),
                    (StatTrend::Flat, "0.0%"),
                ][column];

                tile(
                    revenue()
                        .trend(trend)
                        .delta(delta)
                        .good(if row == 0 { StatGood::Up } else { StatGood::Down }),
                )
            })
        },
        cx,
    )
}

fn tones(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(
                &["delta", "sparkline"],
                &["neutral", "info", "success", "warning", "danger"],
                cx,
                |row, column| {
                    let stat = revenue()
                        .tone([Tone::Neutral, Tone::Info, Tone::Success, Tone::Warning, Tone::Danger][row])
                        .trend(StatTrend::Up)
                        .delta("+12.4%");

                    tile(if column == 1 {
                        stat.sparkline(Sparkline::new(("tone", row)).data([
                            18.0, 21.0, 19.0, 24.0, 26.0, 25.0, 29.0, 31.0, 28.0, 34.0, 37.0, 41.0,
                        ]).label("Revenue"))
                    } else {
                        stat
                    })
                },
            )
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            div().child(Group::new("kpi")
                .layout(GroupLayout::Grid)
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
