use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Date, DateTime, ScheduleEvent, Tone, WeekView, Weekday};

fn at(text: &str) -> DateTime {
    DateTime::parse(text).expect("the example dates are valid")
}

pub fn example() -> impl IntoElement {
    let events = [
        ScheduleEvent::new("e1", "Paulo Mendes", at("2026-03-16T09:00")).end(at("2026-03-16T10:00")),
        ScheduleEvent::new("e2", "Ana Lima", at("2026-03-17T09:30"))
            .end(at("2026-03-17T11:00"))
            .tone(Tone::Warning),
        ScheduleEvent::new("e3", "Renato Dias", at("2026-03-17T10:00")).end(at("2026-03-17T11:30")),
        ScheduleEvent::new("e4", "João Pereira", at("2026-03-19T11:00"))
            .end(at("2026-03-19T12:00"))
            .tone(Tone::Danger),
        ScheduleEvent::new("e5", "Dental congress", at("2026-03-18"))
            .end(at("2026-03-20"))
            .all_day(true),
    ];

    div().w_full().child(
        WeekView::new("appointments")
            .date(Date::parse("2026-03-16").expect("the example date is valid"))
            .end_hour(14)
            .events(events)
            .height(px(360.0))
            .now(at("2026-03-18T10:20"))
            .week_start(Weekday::Monday),
    )
}
