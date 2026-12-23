use super::schedule_support::{at, day, week_events, week_resources};
use super::{captioned, column, still};
use gpui::{
    AnyElement, AnyView, App, AppContext, Context, Div, IntoElement, ParentElement, Render, Window, div,
    prelude::*, px,
};
use grid_gpui::{
    ActiveTheme, Agenda, Date, DayView, MonthView, ScheduleToolbar, ScheduleView, Weekday,
    WeekView, tokens,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Views", view: views },
    super::Tab { label: "Options", view: options },
];

fn views(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page { date: day(16), view: ScheduleView::Week, framed: true }).into()
}

fn toolbar(caption: &'static str, cx: &App, toolbar: ScheduleToolbar) -> Div {
    captioned(caption, cx, [toolbar.into_any_element()])
}

fn options(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let base = |id: &'static str| ScheduleToolbar::new(id).date(day(16)).now(at(16, 10, 20));

            column()
                .gap(tokens::SPACE_6)
                .child(toolbar(
                    "All four views",
                    cx,
                    base("all").view(ScheduleView::Week).week_start(Weekday::Monday),
                ))
                .child(toolbar(
                    "Day and week only",
                    cx,
                    base("two").view(ScheduleView::Day).views([ScheduleView::Day, ScheduleView::Week]),
                ))
                .child(toolbar(
                    "Month view, week starts on Sunday",
                    cx,
                    base("sunday").view(ScheduleView::Month).week_start(Weekday::Sunday),
                ))
                .child(toolbar(
                    "Week view, week starts on Monday",
                    cx,
                    base("monday").view(ScheduleView::Week).week_start(Weekday::Monday),
                ))
                .child(toolbar(
                    "Agenda of 7 days",
                    cx,
                    base("seven").view(ScheduleView::Agenda).agenda_days(7),
                ))
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page { date: day(16), view: ScheduleView::Week, framed: false }).into()
}

/// The toolbar and the view it switches to. `framed` puts them in a box of the size of the gallery tab.
struct Page {
    date: Date,
    view: ScheduleView,
    framed: bool,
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
                .when(self.framed, |view| view.height(px(408.0)))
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
                .when(self.framed, |view| view.height(px(408.0)))
                .into_any_element(),
        }
    }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (dated, viewed) = (cx.entity(), cx.entity());
        let line = cx.theme().colors.line;

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_3)
            .when(self.framed, |page| {
                page.w(px(820.0))
                    .h(px(500.0))
                    .overflow_hidden()
                    .border_1()
                    .border_color(line)
            })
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
