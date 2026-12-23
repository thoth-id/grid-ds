//! What the schedule pages share: December 2026 dates, the line that says what happened and the
//! data of the previews.

use super::captioned;
use gpui::{App, Div, IntoElement, ParentElement, SharedString, Styled, div, px};
use grid_gpui::{ActiveTheme, Date, DateTime, ScheduleEvent, ScheduleResource, Time, Tone, tokens};

pub fn day(day: u8) -> Date {
    Date {
        year: 2026,
        month: 12,
        day,
    }
}

pub fn at(day_of_month: u8, hour: u8, minute: u8) -> DateTime {
    DateTime::new(day(day_of_month), Time { hour, minute })
}

const WEEKDAYS: [&str; 7] = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/// "Fri 18", the way the status lines of the schedule pages name a day.
pub fn day_label(date: Date) -> String {
    format!("{} {}", WEEKDAYS[date.weekday().index()], date.day)
}

/// "10:00 AM".
pub fn clock(time: DateTime) -> String {
    let hour = time.time.hour;

    format!(
        "{}:{:02} {}",
        if hour % 12 == 0 { 12 } else { hour % 12 },
        time.time.minute,
        if hour < 12 { "AM" } else { "PM" }
    )
}

/// "Fri 18, 10:00 AM".
pub fn when(time: DateTime) -> String {
    format!("{}, {}", day_label(time.date), clock(time))
}

/// "Fri 18, 10:00 AM to 10:30 AM".
pub fn span(start: DateTime, end: DateTime) -> String {
    format!("{} to {}", when(start), clock(end))
}

pub fn opened(event: &ScheduleEvent) -> String {
    if event.all_day {
        format!("Opened: {}, {}", event.title, day_label(event.start.date))
    } else {
        format!("Opened: {}, {}", event.title, when(event.start))
    }
}

/// Returns the name of a professional of the day and week pages.
pub fn who(id: Option<&SharedString>) -> &'static str {
    match id.map(|id| id.as_ref()) {
        Some("camila") => "Dr. Camila Rocha",
        Some("andre") => "Dr. André Souza",
        Some("marina") => "Marina Alves",
        _ => "",
    }
}

/// Returns the mono line above a preview.
pub fn status_line(text: &SharedString, cx: &App) -> impl IntoElement {
    div()
        .text_color(cx.theme().colors.ink_muted)
        .font_family(tokens::FONT_MONO)
        .text_size(px(12.0))
        .line_height(px(16.0))
        .child(text.clone())
}

pub fn week_events() -> Vec<ScheduleEvent> {
    let camila = |event: ScheduleEvent| event.resource_id("camila").location("Dr. Camila, room 1");
    let andre = |event: ScheduleEvent| event.resource_id("andre").location("Dr. André, room 2");

    vec![
        camila(ScheduleEvent::new("e1", "Paulo Mendes", at(14, 9, 0)).end(at(14, 9, 30))),
        camila(ScheduleEvent::new("e2", "Ana Beatriz Lima", at(14, 10, 0)).end(at(14, 11, 0))),
        andre(ScheduleEvent::new("e3", "João Pereira", at(15, 9, 0)).end(at(15, 10, 0))),
        camila(
            ScheduleEvent::new("e4", "Fernanda Costa", at(15, 9, 30))
                .end(at(15, 10, 30))
                .tone(Tone::Warning),
        ),
        andre(ScheduleEvent::new("e5", "Renato Dias", at(15, 9, 45)).end(at(15, 10, 15))),
        camila(ScheduleEvent::new("e6", "Luiza Martins", at(16, 8, 30)).end(at(16, 9, 0))),
        andre(ScheduleEvent::new("e7", "Carlos Eduardo", at(16, 11, 0)).end(at(16, 12, 0))),
        camila(
            ScheduleEvent::new("e8", "Helena Barros", at(16, 11, 30))
                .end(at(16, 12, 30))
                .tone(Tone::Danger),
        ),
        andre(
            ScheduleEvent::new("e9", "Sofia Ramos", at(16, 14, 0))
                .end(at(16, 15, 30))
                .tone(Tone::Warning),
        ),
        andre(ScheduleEvent::new("e10", "Gabriel Nunes", at(17, 9, 0)).end(at(17, 9, 30))),
        camila(ScheduleEvent::new("e11", "Patrícia Moura", at(17, 15, 0)).end(at(17, 16, 0))),
        camila(ScheduleEvent::new("e12", "Marcos Vieira", at(18, 10, 0)).end(at(18, 11, 30))),
        ScheduleEvent::new("e13", "Team training", at(18, 0, 0))
            .end(at(18, 0, 0))
            .all_day(true),
        andre(ScheduleEvent::new("e14", "Beatriz Campos", at(19, 9, 0)).end(at(19, 10, 0))),
    ]
}

pub fn week_resources() -> Vec<ScheduleResource> {
    vec![
        ScheduleResource::new("camila", "Dr. Camila Rocha"),
        ScheduleResource::new("andre", "Dr. André Souza"),
    ]
}

/// A schedule in a bordered box, under a caption.
pub fn pane(caption: &'static str, width: f32, height: f32, child: impl IntoElement, cx: &App) -> Div {
    captioned(
        caption,
        cx,
        [div()
            .w(px(width))
            .h(px(height))
            .overflow_hidden()
            .border_1()
            .border_color(cx.theme().colors.line)
            .child(child)
            .into_any_element()],
    )
}
