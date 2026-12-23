use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Agenda, DateTime, ScheduleEvent, ScheduleResource, Tone};

fn at(text: &str) -> DateTime {
    DateTime::parse(text).expect("the example dates are valid")
}

pub fn example() -> impl IntoElement {
    let resources = [
        ScheduleResource::new("camila", "Dr. Camila Rocha"),
        ScheduleResource::new("andre", "Dr. André Souza"),
    ];
    let events = [
        ScheduleEvent::new("e1", "Paulo Mendes", at("2026-03-16T09:00"))
            .end(at("2026-03-16T09:30"))
            .resource_id("camila"),
        ScheduleEvent::new("e2", "Ana Beatriz Lima", at("2026-03-16T10:00"))
            .end(at("2026-03-16T11:00"))
            .location("Room 2")
            .resource_id("andre")
            .tone(Tone::Warning),
        ScheduleEvent::new("e3", "Dental congress", at("2026-03-17")).all_day(true),
        ScheduleEvent::new("e4", "João Pereira", at("2026-03-17T14:00"))
            .end(at("2026-03-17T15:00"))
            .resource_id("camila")
            .tone(Tone::Danger),
    ];

    div()
        .id("events-by-day")
        .w_full()
        .h(px(360.0))
        .overflow_y_scroll()
        .child(Agenda::new("by-day").events(events).resources(resources))
}
