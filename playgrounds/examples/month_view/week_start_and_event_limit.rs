use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Date, DateTime, MonthView, ScheduleEvent, Weekday};

fn at(text: &str) -> DateTime {
    DateTime::parse(text).expect("the example dates are valid")
}

pub fn example() -> impl IntoElement {
    let events = [
        ScheduleEvent::new("e1", "Renato Dias", at("2026-03-18T08:30")),
        ScheduleEvent::new("e2", "João Pereira", at("2026-03-18T09:30")),
        ScheduleEvent::new("e3", "Fernanda Costa", at("2026-03-18T11:00")),
    ];

    div()
        .id("week-start-and-limit")
        .w_full()
        .h(px(680.0))
        .overflow_y_scroll()
        .child(
            MonthView::new("limited")
                .date(Date::parse("2026-03-01").expect("the example date is valid"))
                .events(events)
                .max_events(2)
                .now(at("2026-03-18T12:00"))
                .week_start(Weekday::Monday),
        )
}
