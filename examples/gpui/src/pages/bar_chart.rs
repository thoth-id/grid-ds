use super::{caption, column, row, still};
use gpui::{AnyView, App, Div, SharedString, Window, div, prelude::*, px};
use grid_gpui::{
    BarChart, BarSeries, ChartThreshold, Orientation, ThresholdTone, tokens,
};

const MONTHS: [&str; 12] = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const REVENUE: [f64; 12] = [
    18400.0, 21250.0, 19800.0, 24100.0, 26900.0, 25300.0, 29700.0, 31200.0, 28600.0, 34800.0,
    37400.0, 41900.0,
];
const LAST_YEAR: [f64; 12] = [
    15200.0, 17900.0, 17100.0, 19600.0, 21800.0, 22400.0, 24100.0, 25900.0, 24700.0, 28300.0,
    30100.0, 33800.0,
];

/// Returns a whole number with commas between the thousands.
pub fn group(value: f64) -> String {
    let digits = format!("{}", value.abs().round() as i64);
    let mut grouped = String::new();

    for (index, digit) in digits.chars().enumerate() {
        if index > 0 && (digits.len() - index) % 3 == 0 {
            grouped.push(',');
        }

        grouped.push(digit);
    }

    if value < 0.0 { format!("-{grouped}") } else { grouped }
}

pub fn brl(value: f64) -> SharedString {
    format!("R$ {}", group(value)).into()
}

pub fn brl_thousands(value: f64) -> SharedString {
    if value == 0.0 {
        "0".into()
    } else {
        format!("R$ {}k", value / 1000.0).into()
    }
}

const CHANNELS: [&str; 5] = ["Site", "App", "Marketplace", "WhatsApp", "Physical store"];
const ORDERS: [f64; 5] = [642.0, 488.0, 291.0, 187.0, 96.0];
const LAST_MONTH: [f64; 5] = [588.0, 455.0, 302.0, 164.0, 110.0];

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Layouts", view: layouts },
    super::Tab { label: "Thresholds", view: thresholds },
];

fn block(text: &'static str, chart: BarChart, cx: &App) -> Div {
    div().w(px(360.0)).child(caption(text, cx)).child(chart)
}

fn layouts(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let months = || MONTHS[6..].iter().copied();

            row().items_start().gap(tokens::SPACE_3).children([
                block(
                    "Vertical",
                    BarChart::new("vertical")
                        .categories(months())
                        .data(REVENUE[6..].iter().copied())
                        .name("2026")
                        .format(brl)
                        .axis_format(brl_thousands)
                        .height(200.0),
                    cx,
                ),
                block(
                    "Grouped",
                    BarChart::new("grouped")
                        .categories(months())
                        .series([
                            BarSeries::new("2026", REVENUE[6..].iter().copied()),
                            BarSeries::new("2025", LAST_YEAR[6..].iter().copied()),
                        ])
                        .format(brl)
                        .axis_format(brl_thousands)
                        .height(200.0),
                    cx,
                ),
                block(
                    "Horizontal",
                    BarChart::new("horizontal")
                        .orientation(Orientation::Horizontal)
                        .categories(CHANNELS)
                        .data(ORDERS)
                        .name("Orders")
                        .height(200.0),
                    cx,
                ),
                block(
                    "Horizontal grouped",
                    BarChart::new("horizontal-grouped")
                        .orientation(Orientation::Horizontal)
                        .categories(CHANNELS)
                        .series([
                            BarSeries::new("November", ORDERS),
                            BarSeries::new("October", LAST_MONTH),
                        ])
                        .height(200.0),
                    cx,
                ),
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
                    BarChart::new(id)
                        .orientation(Orientation::Horizontal)
                        .categories(CHANNELS)
                        .data(ORDERS)
                        .name("Orders")
                        .thresholds(thresholds)
                        .height(200.0),
                    cx,
                )
            };

            row().items_start().gap(tokens::SPACE_3).children([
                chart(
                    "danger",
                    "Danger",
                    vec![ChartThreshold::new(400.0).label("Limit 400").tone(ThresholdTone::Danger)],
                ),
                chart(
                    "warning",
                    "Warning",
                    vec![ChartThreshold::new(400.0).label("Watch 400").tone(ThresholdTone::Warning)],
                ),
                chart(
                    "success",
                    "Success",
                    vec![ChartThreshold::new(400.0).label("Goal 400").tone(ThresholdTone::Success)],
                ),
                chart(
                    "together",
                    "Together",
                    vec![
                        ChartThreshold::new(150.0).label("Limit 150").tone(ThresholdTone::Danger),
                        ChartThreshold::new(400.0).label("Watch 400").tone(ThresholdTone::Warning),
                        ChartThreshold::new(650.0).label("Goal 650").tone(ThresholdTone::Success),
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
            let chart = |text, chart: BarChart| div().child(caption(text, cx)).child(chart);

            column()
                .max_w(px(900.0))
                .gap(tokens::SPACE_8)
                .child(chart(
                    "Revenue per month, 2026",
                    BarChart::new("revenue")
                        .label("Revenue per month, 2026")
                        .categories(MONTHS)
                        .data(REVENUE)
                        .name("2026")
                        .format(brl)
                        .axis_format(brl_thousands)
                        .height(220.0),
                ))
                .child(
                    div()
                        .flex()
                        .gap(tokens::SPACE_8)
                        .child(div().flex_1().min_w_0().child(chart(
                            "Grouped, compared with 2025",
                            BarChart::new("grouped")
                                .label("Revenue 2026 and 2025")
                                .categories(MONTHS[6..].iter().copied())
                                .series([
                                    BarSeries::new("2026", REVENUE[6..].iter().copied()),
                                    BarSeries::new("2025", LAST_YEAR[6..].iter().copied()),
                                ])
                                .format(brl)
                                .axis_format(brl_thousands)
                                .height(220.0),
                        )))
                        .child(div().flex_1().min_w_0().child(chart(
                            "Horizontal, with a goal",
                            BarChart::new("horizontal")
                                .label("Orders by channel in November")
                                .orientation(Orientation::Horizontal)
                                .categories(["Site", "App", "Marketplace", "WhatsApp", "Physical store"])
                                .data([642.0, 488.0, 291.0, 187.0, 96.0])
                                .name("Orders")
                                .thresholds([ChartThreshold::new(400.0)
                                    .label("Goal 400")
                                    .tone(ThresholdTone::Success)])
                                .height(220.0),
                        ))),
                )
        },
        cx,
    )
}
