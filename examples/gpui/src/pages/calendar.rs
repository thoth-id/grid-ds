use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{Calendar, Date, Language};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        value: Some(Date { year: 2026, month: 12, day: 18 }),
    })
    .into()
}

struct Page {
    value: Option<Date>,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();

        div().child(
            Calendar::new("calendar")
                .locale(Language::En)
                .today(Date { year: 2026, month: 12, day: 18 })
                .value(self.value)
                .on_value_change(move |date, _, cx| {
                    let date = *date;

                    page.update(cx, |page, cx| {
                        page.value = Some(date);
                        cx.notify();
                    });
                }),
        )
    }
}
