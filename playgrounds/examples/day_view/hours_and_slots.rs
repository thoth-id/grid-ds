use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Date, DateTime, DayView, ScheduleEvent, ScheduleSlot};

fn at(text: &str) -> DateTime {
    DateTime::parse(text).expect("the example dates are valid")
}

pub fn example() -> impl IntoElement {
    let events = [
        ScheduleEvent::new("e1", "Paulo Mendes", at("2026-03-16T09:15")).end(at("2026-03-16T09:45")),
        ScheduleEvent::new("e2", "Equipment check", at("2026-03-16")).all_day(true),
    ];

    div().w_full().child(
        DayView::new("hours-and-slots")
            .date(Date::parse("2026-03-16").expect("the example date is valid"))
            .end_hour(13)
            .events(events)
            .height(px(360.0))
            .now(at("2026-03-16T10:10"))
            .read_only(true)
            .slot(ScheduleSlot::Quarter)
            .start_hour(8)
            .work_end(12)
            .work_start(9),
    )
}
