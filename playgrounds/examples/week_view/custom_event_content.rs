use gpui::{FontWeight, IntoElement, div, prelude::*, px};
use grid_gpui::{Date, DateTime, ScheduleEvent, WeekView, Weekday};

fn at(text: &str) -> DateTime {
    DateTime::parse(text).expect("the example dates are valid")
}

pub fn example() -> impl IntoElement {
    let events = [
        ScheduleEvent::new("e1", "Paulo Mendes", at("2026-03-16T09:00"))
            .end(at("2026-03-16T10:30"))
            .location("Room 1"),
        ScheduleEvent::new("e2", "Ana Lima", at("2026-03-18T10:30"))
            .end(at("2026-03-18T12:00"))
            .location("Room 2"),
    ];

    div().w_full().child(
        WeekView::new("custom-content")
            .date(Date::parse("2026-03-16").expect("the example date is valid"))
            .end_hour(14)
            .events(events)
            .height(px(360.0))
            .now(at("2026-03-16T08:30"))
            .read_only(true)
            .render_event(|event, _, _| {
                div()
                    .flex()
                    .flex_col()
                    .child(
                        div()
                            .font_weight(FontWeight::SEMIBOLD)
                            .children(event.location.clone()),
                    )
                    .child(event.title.clone())
                    .into_any_element()
            })
            .week_start(Weekday::Monday),
    )
}
