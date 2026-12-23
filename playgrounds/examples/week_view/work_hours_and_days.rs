use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Date, DateTime, ScheduleEvent, ScheduleSlot, WeekView, Weekday};

fn at(text: &str) -> DateTime {
    DateTime::parse(text).expect("the example dates are valid")
}

pub fn example() -> impl IntoElement {
    let events = [
        ScheduleEvent::new("e1", "Paulo Mendes", at("2026-03-16T10:00")).end(at("2026-03-16T11:00")),
        ScheduleEvent::new("e2", "Saturday shift", at("2026-03-21T09:00"))
            .end(at("2026-03-21T11:00")),
    ];

    div().w_full().child(
        WeekView::new("working-hours")
            .all_day_row(true)
            .date(Date::parse("2026-03-16").expect("the example date is valid"))
            .end_hour(20)
            .events(events)
            .height(px(360.0))
            .now(at("2026-03-16T09:40"))
            .slot(ScheduleSlot::Hour)
            .start_hour(7)
            .week_start(Weekday::Monday)
            .work_days([
                Weekday::Monday,
                Weekday::Tuesday,
                Weekday::Wednesday,
                Weekday::Thursday,
                Weekday::Friday,
            ])
            .work_end(18)
            .work_start(9),
    )
}
