use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{
    Agenda, Date, DateTime, DayView, MonthView, ScheduleEvent, ScheduleToolbar, ScheduleView,
    WeekView, Weekday, tokens,
};

struct DrivesTheView {
    date: Date,
    view: ScheduleView,
}

fn at(text: &str) -> DateTime {
    DateTime::parse(text).expect("the example dates are valid")
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| DrivesTheView {
        date: at("2026-03-18").date,
        view: ScheduleView::Week,
    })
    .into()
}

impl Render for DrivesTheView {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (on_date, on_view) = (cx.entity(), cx.entity());
        let now = at("2026-03-18T10:20");
        let events = [
            ScheduleEvent::new("e1", "Paulo Mendes", at("2026-03-18T09:00"))
                .end(at("2026-03-18T10:00")),
            ScheduleEvent::new("e2", "Ana Lima", at("2026-03-19T11:00"))
                .end(at("2026-03-19T12:00")),
        ];
        let toolbar = ScheduleToolbar::new("drives-toolbar")
            .date(self.date)
            .now(now)
            .view(self.view)
            .week_start(Weekday::Monday)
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
            });
        let calendar = match self.view {
            ScheduleView::Day => DayView::new("drives-day")
                .date(self.date)
                .events(events)
                .now(now)
                .into_any_element(),
            ScheduleView::Week => WeekView::new("drives-week")
                .date(self.date)
                .events(events)
                .now(now)
                .week_start(Weekday::Monday)
                .into_any_element(),
            ScheduleView::Month => MonthView::new("drives-month")
                .date(self.date)
                .events(events)
                .now(now)
                .week_start(Weekday::Monday)
                .into_any_element(),
            ScheduleView::Agenda => Agenda::new("drives-agenda")
                .date(self.date)
                .days(14)
                .events(events)
                .into_any_element(),
        };

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_3)
            .w_full()
            .child(toolbar)
            .child(
                div()
                    .id("drives-box")
                    .h(px(360.0))
                    .overflow_y_scroll()
                    .child(calendar),
            )
    }
}
