use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Date, DateTime, DayView, ScheduleEvent, ScheduleResource, Tone};

fn at(text: &str) -> DateTime {
    DateTime::parse(text).expect("the example dates are valid")
}

pub fn example() -> impl IntoElement {
    let resources = [
        ScheduleResource::new("camila", "Dr. Camila").sub("Orthodontics"),
        ScheduleResource::new("andre", "Dr. André").sub("Implants"),
        ScheduleResource::new("marina", "Marina").sub("Hygiene"),
    ];
    let events = [
        ScheduleEvent::new("e1", "Paulo Mendes", at("2026-03-16T09:00"))
            .end(at("2026-03-16T10:00"))
            .resource_id("camila"),
        ScheduleEvent::new("e2", "Ana Beatriz Lima", at("2026-03-16T10:00"))
            .end(at("2026-03-16T11:30"))
            .resource_id("andre")
            .tone(Tone::Warning),
        ScheduleEvent::new("e3", "João Pereira", at("2026-03-16T09:30"))
            .end(at("2026-03-16T10:30"))
            .resource_id("marina")
            .tone(Tone::Danger),
    ];

    div().w_full().child(
        DayView::new("professionals")
            .date(Date::parse("2026-03-16").expect("the example date is valid"))
            .end_hour(14)
            .events(events)
            .height(px(360.0))
            .now(at("2026-03-16T11:40"))
            .resources(resources),
    )
}
