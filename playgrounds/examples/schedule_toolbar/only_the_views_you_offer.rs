use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{Date, DateTime, ScheduleToolbar, ScheduleView};

struct OnlyTheViewsYouOffer {
    date: Date,
    view: ScheduleView,
}

fn at(text: &str) -> DateTime {
    DateTime::parse(text).expect("the example dates are valid")
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| OnlyTheViewsYouOffer {
        date: at("2026-03-18").date,
        view: ScheduleView::Day,
    })
    .into()
}

impl Render for OnlyTheViewsYouOffer {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (on_date, on_view) = (cx.entity(), cx.entity());

        div().w_full().child(
            ScheduleToolbar::new("fewer-views")
                .date(self.date)
                .now(at("2026-03-18T10:20"))
                .view(self.view)
                .views([ScheduleView::Day, ScheduleView::Week])
                .on_date_change(move |date, _, cx| {
                    let date = *date;

                    on_date.update(cx, |page, cx| {
                        page.date = date;
                        cx.notify();
                    })
                })
                .on_view_change(move |view, _, cx| {
                    let view = *view;

                    on_view.update(cx, |page, cx| {
                        page.view = view;
                        cx.notify();
                    })
                }),
        )
    }
}
