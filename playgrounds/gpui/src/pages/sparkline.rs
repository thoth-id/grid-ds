use super::bar_chart::brl;
use super::{caption, matrix, still};
use gpui::{AnyElement, AnyView, App, Div, FontWeight, SharedString, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, Sparkline, tokens};

fn tile(title: &'static str, value: &'static str, sparkline: Sparkline, cx: &App) -> Div {
    div()
        .flex_1()
        .min_w_0()
        .child(caption(title, cx).mb_0())
        .child(
            div()
                .mt(px(4.0))
                .mb(px(8.0))
                .text_color(cx.theme().colors.ink)
                .font_weight(FontWeight::SEMIBOLD)
                .text_size(px(24.0))
                .line_height(px(32.0))
                .child(value),
        )
        .child(sparkline.label(title))
}

fn percent(value: f64) -> SharedString {
    format!("{value}%").into()
}

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Series", view: series_tab },
    super::Tab { label: "Heights", view: heights_tab },
];

const GROWTH: [f64; 12] = [18.0, 21.0, 19.0, 24.0, 26.0, 25.0, 29.0, 31.0, 28.0, 34.0, 37.0, 41.0];

fn series(index: usize) -> Vec<f64> {
    match index {
        0 => GROWTH.to_vec(),
        1 => GROWTH.iter().rev().copied().collect(),
        2 => vec![20.0, 20.0, 21.0, 20.0, 20.0, 21.0, 20.0, 20.0, 21.0, 20.0],
        _ => vec![12.0, 30.0, 8.0, 26.0, 14.0, 32.0, 10.0, 28.0, 16.0, 30.0],
    }
}

fn spark(id: (&'static str, usize), data: Vec<f64>, height: f32, show_last: bool) -> AnyElement {
    div()
        .w(px(160.0))
        .child(Sparkline::new(id).data(data).height(height).show_last(show_last).label("Series"))
        .into_any_element()
}

fn series_tab(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(
                &["line", "with the last value"],
                &["Growth", "Decline", "Flat", "Volatile"],
                cx,
                |row, column| spark(("series", row * 2 + column), series(row), 32.0, column == 1),
            )
        },
        cx,
    )
}

fn heights_tab(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["24", "32", "48"], &["line", "with the last value"], cx, |row, column| {
                spark(("height", row * 3 + column), GROWTH.to_vec(), [24.0, 32.0, 48.0][column], row == 1)
            })
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let revenue = [18.0, 21.0, 19.0, 24.0, 26.0, 25.0, 29.0, 31.0, 28.0, 34.0, 37.0, 41.0]
                .map(|value| value * 1000.0);
            let orders = [
                212.0, 198.0, 240.0, 231.0, 260.0, 255.0, 249.0, 281.0, 276.0, 302.0, 295.0,
                318.0, 301.0, 340.0,
            ];
            let refunds = [2.1, 2.4, 2.2, 2.6, 2.3, 2.5, 2.2, 2.1, 2.4, 2.3];

            div()
                .flex()
                .flex_col()
                .child(
                    div()
                        .flex()
                        .gap(tokens::SPACE_6)
                        .max_w(px(900.0))
                        .child(tile(
                            "Revenue, last 12 months",
                            "R$ 41,000",
                            Sparkline::new("revenue").data(revenue).format(brl),
                            cx,
                        ))
                        .child(tile(
                            "Orders, last 14 days",
                            "340",
                            Sparkline::new("orders").data(orders).height(40.0),
                            cx,
                        ))
                        .child(tile(
                            "Refund rate",
                            "2.3%",
                            Sparkline::new("refunds").data(refunds).format(percent),
                            cx,
                        )),
                )
                .child(
                    div()
                        .mt(tokens::SPACE_6)
                        .max_w(px(320.0))
                        .child(caption("With the last value", cx).mb_0())
                        .child(
                            Sparkline::new("last")
                                .data(revenue)
                                .show_last(true)
                                .format(brl)
                                .label("Revenue"),
                        ),
                )
        },
        cx,
    )
}
