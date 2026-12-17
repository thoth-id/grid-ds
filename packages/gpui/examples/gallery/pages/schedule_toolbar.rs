use super::schedule_support::{at, day, week_events, week_resources};
use gpui::{
    AnyElement, AnyView, App, AppContext, Context, IntoElement, ParentElement, Render, Window, div,
    prelude::*,
};
use grid_gpui::{
    Agenda, Date, DayView, Language, MonthView, ScheduleToolbar, ScheduleView, Strings, Weekday,
    WeekView, tokens,
};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    Strings::new(Language::PtBr).apply(cx);

    cx.new(|_| Page { date: day(16), view: ScheduleView::Week }).into()
}

struct Page {
    date: Date,
    view: ScheduleView,
}

impl Page {
    fn body(&self) -> AnyElement {
        match self.view {
            ScheduleView::Day => DayView::new("day")
                .events(week_events())
                .resources(week_resources())
                .date(self.date)
                .now(at(16, 10, 20))
                .start_hour(8)
                .end_hour(19)
                .into_any_element(),
            ScheduleView::Month => MonthView::new("month")
                .events(week_events())
                .date(self.date)
                .now(at(16, 10, 20))
                .into_any_element(),
            ScheduleView::Agenda => Agenda::new("agenda")
                .events(week_events())
                .resources(week_resources())
                .date(self.date)
                .days(14)
                .into_any_element(),
            ScheduleView::Week => WeekView::new("week")
                .events(week_events())
                .date(self.date)
                .now(at(16, 10, 20))
                .week_start(Weekday::Monday)
                .start_hour(8)
                .end_hour(19)
                .work_start(9)
                .work_end(17)
                .work_days([
                    Weekday::Monday,
                    Weekday::Tuesday,
                    Weekday::Wednesday,
                    Weekday::Thursday,
                    Weekday::Friday,
                    Weekday::Saturday,
                ])
                .into_any_element(),
        }
    }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (dated, viewed) = (cx.entity(), cx.entity());

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_3)
            .child(
                ScheduleToolbar::new("toolbar")
                    .view(self.view)
                    .date(self.date)
                    .week_start(Weekday::Monday)
                    .agenda_days(14)
                    .now(at(16, 10, 20))
                    .on_view_change(move |view, _, cx| {
                        let view = *view;

                        viewed.update(cx, |page, cx| {
                            page.view = view;
                            cx.notify();
                        });
                    })
                    .on_date_change(move |date, _, cx| {
                        let date = *date;

                        dated.update(cx, |page, cx| {
                            page.date = date;
                            cx.notify();
                        });
                    }),
            )
            .child(self.body())
    }
}
