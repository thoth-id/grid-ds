use super::{row, still};
use gpui::{AnyView, App, AppContext, Context, Div, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, Date, DateRange, InputDateRange, Language, Size, StyledExt, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "States", view: states },
];

fn block(caption: &'static str, child: InputDateRange, cx: &App) -> Div {
    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_2)
        .child(
            div()
                .text_style(tokens::TEXT_CAPTION)
                .text_color(cx.theme().colors.ink_muted)
                .child(caption),
        )
        .child(div().w(px(300.0)).child(child))
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let range = DateRange {
                start: day(2026, 12, 2),
                end: day(2026, 12, 9),
            };
            let period = |id: &'static str| {
                InputDateRange::new(id)
                    .aria_label("Period")
                    .locale(Language::En)
                    .today(day(2026, 12, 18))
            };

            row()
                .items_start()
                .child(block("Empty", period("empty"), cx))
                .child(block("Filled", period("filled").value(Some(range)), cx))
                .child(block("Small", period("small").size(Size::Sm).value(Some(range)), cx))
                .child(block("Large", period("large").size(Size::Lg).value(Some(range)), cx))
                .child(block("Locked", period("locked").locked(true).value(Some(range)), cx))
                .child(block("Disabled", period("disabled").disabled(true).value(Some(range)), cx))
                .child(block("Error", period("error").error("Pick a period."), cx))
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        period: Some(DateRange {
            start: day(2026, 12, 2),
            end: day(2026, 12, 9),
        }),
    })
    .into()
}

struct Page {
    period: Option<DateRange>,
}

fn day(year: i32, month: u8, day: u8) -> Date {
    Date { year, month, day }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();

        div().w(px(560.0)).child(
            InputDateRange::new("period")
                .label("Reporting period")
                .locale(Language::En)
                .today(day(2026, 6, 15))
                .min(day(2026, 1, 1))
                .max(day(2027, 3, 31))
                .default_open(true)
                .value(self.period)
                .on_value_change(move |value, _, cx| {
                    let value = *value;

                    page.update(cx, |page, cx| {
                        page.period = value;
                        cx.notify();
                    });
                }),
        )
    }
}
