use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Date, DateTime, MonthView, ScheduleEvent, Tone};

fn at(text: &str) -> DateTime {
    DateTime::parse(text).expect("the example dates are valid")
}

pub fn example() -> impl IntoElement {
    let events = [
        ScheduleEvent::new("e1", "Paulo Mendes", at("2026-03-04T09:00")),
        ScheduleEvent::new("e2", "Ana Lima", at("2026-03-10T10:00")).tone(Tone::Warning),
        ScheduleEvent::new("e3", "Congress", at("2026-03-11"))
            .end(at("2026-03-13"))
            .all_day(true),
        ScheduleEvent::new("e4", "Renato Dias", at("2026-03-18T08:30")),
        ScheduleEvent::new("e5", "João Pereira", at("2026-03-18T09:30")).tone(Tone::Danger),
        ScheduleEvent::new("e6", "Fernanda Costa", at("2026-03-18T11:00")),
        ScheduleEvent::new("e7", "Marina Alves", at("2026-03-18T14:00")),
    ];

    div()
        .id("events-in-a-month")
        .w_full()
        .h(px(600.0))
        .overflow_y_scroll()
        .child(
            MonthView::new("month")
                .date(Date::parse("2026-03-01").expect("the example date is valid"))
                .events(events)
                .now(at("2026-03-18T12:00")),
        )
}
