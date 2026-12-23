use super::{matrix, still};
use gpui::{AnyElement, AnyView, App, FontWeight, Window, div, prelude::*, px};
use grid_gpui::{Badge, Card, CardContent, CardGrid, CardHeader, CardTitle, Tone};

fn metric(
    title: &'static str,
    value: &'static str,
    badge: Option<(&'static str, Tone)>,
) -> AnyElement {
    let header = CardHeader::new().child(CardTitle::new(title));
    let header = match badge {
        Some((text, tone)) => header.actions(Badge::new(text).tone(tone)),
        None => header,
    };

    Card::new()
        .child(header)
        .child(
            CardContent::new().child(
                div()
                    .text_size(px(24.0))
                    .line_height(px(30.0))
                    .font_weight(FontWeight::SEMIBOLD)
                    .child(value),
            ),
        )
        .into_any_element()
}

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Widths", view: widths },
];

fn widths(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["preview"], &["130", "190", "280"], cx, |row, _| {
                div()
                    .w(px(600.0))
                    .child(
                        CardGrid::new(("widths", row))
                            .min_width(px([130.0, 190.0, 280.0][row]))
                            .child(metric("Revenue", "R$ 48.2k", None))
                            .child(metric("Customers", "1,284", None))
                            .child(metric("Churn", "2.1%", None))
                            .child(metric("Open tickets", "37", None)),
                    )
                    .into_any_element()
            })
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            div().child(
                CardGrid::new("kpi")
                    .min_width(px(180.0))
                    .child(metric("Revenue", "R$ 48.2k", None))
                    .child(metric("Customers", "1,284", None))
                    .child(metric("Churn", "2.1%", Some(("+0.4%", Tone::Danger))))
                    .child(metric("Open tickets", "37", Some(("-12", Tone::Success)))),
            )
        },
        cx,
    )
}
