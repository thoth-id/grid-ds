use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Date, DateRange, InputDateRange, Language};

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
                .today(day(2026, 12, 18))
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
