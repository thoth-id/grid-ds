use super::{caption, row, still};
use gpui::{AnyView, App, Div, SharedString, Window, div, prelude::*, px};
use grid_gpui::{ChartThreshold, LineChart, LinePoint, LineSeries, ThresholdTone, tokens};

const CURRENT: [f64; 30] = [
    212.0, 198.0, 240.0, 231.0, 260.0, 255.0, 249.0, 281.0, 276.0, 302.0, 295.0, 318.0, 301.0,
    340.0, 329.0, 352.0, 338.0, 361.0, 349.0, 377.0, 366.0, 391.0, 384.0, 402.0, 395.0, 418.0,
    409.0, 436.0, 421.0, 447.0,
];
const PREVIOUS: [f64; 30] = [
    180.0, 176.0, 201.0, 194.0, 215.0, 209.0, 207.0, 226.0, 221.0, 244.0, 238.0, 252.0, 246.0,
    268.0, 259.0, 275.0, 270.0, 288.0, 281.0, 299.0, 292.0, 310.0, 305.0, 321.0, 316.0, 334.0,
    327.0, 342.0, 338.0, 355.0,
];
const LATENCY: [f64; 22] = [
    212.0, 205.0, 230.0, 244.0, 238.0, 262.0, 301.0, 356.0, 342.0, 298.0, 276.0, 251.0, 247.0,
    233.0, 229.0, 240.0, 268.0, 289.0, 273.0, 255.0, 244.0, 236.0,
];

fn november(values: &[f64]) -> impl Iterator<Item = LinePoint> + '_ {
    values
        .iter()
        .enumerate()
        .map(|(index, &value)| LinePoint::on(&format!("2026-11-{:02}", index + 1), value))
}

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Series", view: series },
    super::Tab { label: "Thresholds", view: thresholds },
];

fn block(text: &'static str, chart: LineChart, cx: &App) -> Div {
    div().w(px(360.0)).child(caption(text, cx)).child(chart)
}

fn hours(id: &'static str) -> LineChart {
    LineChart::new(id)
        .series([LineSeries::new(
            "p95 latency",
            LATENCY
                .iter()
                .enumerate()
                .map(|(hour, &value)| LinePoint::new(hour as f64, value)),
        )])
        .format(|value| format!("{value} ms").into())
        .axis_format(|value| format!("{value}").into())
        .x_format(|hour, _| -> SharedString { format!("{hour:02}:00").into() })
        .height(200.0)
}

fn series(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let baseline: Vec<f64> = PREVIOUS.iter().map(|value| value - 25.0).collect();

            row().items_start().gap(tokens::SPACE_3).children([
                block("One series", hours("one"), cx),
                block(
                    "Two series",
                    LineChart::new("two")
                        .series([
                            LineSeries::new("This month", november(&CURRENT[..14])),
                            LineSeries::new("Previous period", november(&PREVIOUS[..14])),
                        ])
                        .height(200.0),
                    cx,
                ),
                block(
                    "Three series",
                    LineChart::new("three")
                        .series([
                            LineSeries::new("This month", november(&CURRENT[..14])),
                            LineSeries::new("Previous period", november(&PREVIOUS[..14])),
                            LineSeries::new("Baseline", november(&baseline[..14])),
                        ])
                        .height(200.0),
                    cx,
                ),
                block("Fixed range", hours("fixed").y_min(0.0).y_max(500.0), cx),
            ])
        },
        cx,
    )
}

fn thresholds(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let chart = |id: &'static str, text, thresholds: Vec<ChartThreshold>| {
                block(
                    text,
                    LineChart::new(id)
                        .series([LineSeries::new("Orders", november(&CURRENT))])
                        .thresholds(thresholds)
                        .height(200.0),
                    cx,
                )
            };

            row().items_start().gap(tokens::SPACE_3).children([
                chart(
                    "danger",
                    "Danger",
                    vec![ChartThreshold::new(300.0).label("Limit 300").tone(ThresholdTone::Danger)],
                ),
                chart(
                    "warning",
                    "Warning",
                    vec![ChartThreshold::new(300.0).label("Watch 300").tone(ThresholdTone::Warning)],
                ),
                chart(
                    "success",
                    "Success",
                    vec![ChartThreshold::new(300.0).label("Goal 300").tone(ThresholdTone::Success)],
                ),
                chart(
                    "together",
                    "Together",
                    vec![
                        ChartThreshold::new(150.0).label("Limit 150").tone(ThresholdTone::Danger),
                        ChartThreshold::new(300.0).label("Watch 300").tone(ThresholdTone::Warning),
                        ChartThreshold::new(480.0).label("Goal 480").tone(ThresholdTone::Success),
                    ],
                ),
            ])
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            div()
                .flex()
                .flex_col()
                .gap(tokens::SPACE_8)
                .max_w(px(900.0))
                .child(
                    div()
                        .child(caption("Orders per day, November", cx))
                        .child(
                            LineChart::new("orders")
                                .label("Orders per day in November")
                                .series([
                                    LineSeries::new("This month", november(&CURRENT)),
                                    LineSeries::new("Previous period", november(&PREVIOUS)),
                                ])
                                .height(240.0),
                        ),
                )
                .child(
                    div()
                        .child(caption("Checkout API p95 latency by hour, with a limit", cx))
                        .child(
                            LineChart::new("latency")
                                .label("Checkout API p95 latency by hour")
                                .series([LineSeries::new(
                                    "p95 latency",
                                    LATENCY
                                        .iter()
                                        .enumerate()
                                        .map(|(hour, &value)| LinePoint::new(hour as f64, value)),
                                )])
                                .format(|value| format!("{value} ms").into())
                                .axis_format(|value| format!("{value}").into())
                                .x_format(|hour, _| -> SharedString { format!("{hour:02}:00").into() })
                                .thresholds([ChartThreshold::new(300.0)
                                    .label("SLO 300 ms")
                                    .tone(ThresholdTone::Danger)])
                                .height(220.0),
                        ),
                )
        },
        cx,
    )
}
