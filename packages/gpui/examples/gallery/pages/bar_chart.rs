use super::{column, still};
use gpui::{AnyView, App, Div, SharedString, Window, div, prelude::*, px};
use grid_gpui::{
    ActiveTheme, BarChart, BarSeries, ChartThreshold, Language, Orientation, ThresholdTone, tokens,
};

const MONTHS: [&str; 12] = [
    "Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez",
];
const REVENUE: [f64; 12] = [
    18400.0, 21250.0, 19800.0, 24100.0, 26900.0, 25300.0, 29700.0, 31200.0, 28600.0, 34800.0,
    37400.0, 41900.0,
];
const LAST_YEAR: [f64; 12] = [
    15200.0, 17900.0, 17100.0, 19600.0, 21800.0, 22400.0, 24100.0, 25900.0, 24700.0, 28300.0,
    30100.0, 33800.0,
];

/// A whole number with dots between the thousands, as pt-BR writes it.
pub fn group(value: f64) -> String {
    let digits = format!("{}", value.abs().round() as i64);
    let mut grouped = String::new();

    for (index, digit) in digits.chars().enumerate() {
        if index > 0 && (digits.len() - index) % 3 == 0 {
            grouped.push('.');
        }

        grouped.push(digit);
    }

    if value < 0.0 { format!("-{grouped}") } else { grouped }
}

pub fn brl(value: f64) -> SharedString {
    format!("R$ {}", group(value)).into()
}

pub fn caption(text: &'static str, cx: &App) -> Div {
    div()
        .mb(px(8.0))
        .text_color(cx.theme().colors.ink_muted)
        .text_size(px(12.0))
        .line_height(px(16.0))
        .child(text)
}

fn brl_thousands(value: f64) -> SharedString {
    if value == 0.0 {
        "0".into()
    } else {
        format!("R$ {} mil", value / 1000.0).into()
    }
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
                        .language(Language::PtBr)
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
                                .categories(["Site", "App", "Marketplace", "WhatsApp", "Loja física"])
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
