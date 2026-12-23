use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Agenda, Date, DateTime, ScheduleEvent, Tone};

const EVENTS: [(&str, &str, &str, &str, Tone); 4] = [
    ("e1", "Paulo Mendes", "2026-03-16T09:00", "Room 1", Tone::Neutral),
    ("e2", "Ana Lima", "2026-03-16T10:00", "Room 2", Tone::Warning),
    ("e3", "João Pereira", "2026-03-17T09:00", "Room 1", Tone::Danger),
    ("e4", "Renato Dias", "2026-03-24T11:00", "Room 2", Tone::Neutral),
];

const DAYS: [(&str, Option<u32>); 3] = [("all", None), ("1", Some(1)), ("7", Some(7))];

const PAGE_SIZES: [(&str, usize); 3] = [("2", 2), ("4", 4), ("8", 8)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    days: Option<u32>,
    location: bool,
    page_size: usize,
    selectable: bool,
}

impl Default for Values {
    fn default() -> Self {
        Self {
            days: None,
            location: true,
            page_size: 8,
            selectable: false,
        }
    }
}

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        values: Values::default(),
    })
    .into()
}

fn events(location: bool) -> Vec<ScheduleEvent> {
    EVENTS
        .into_iter()
        .map(|(id, title, start, room, tone)| {
            let start = DateTime::parse(start).expect("the preview dates are valid");
            let event = ScheduleEvent::new(id, title, start).tone(tone);

            if location {
                event.location(room)
            } else {
                event
            }
        })
        .collect()
}

/// Returns the code of an agenda with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let rows: String = EVENTS
        .into_iter()
        .map(|(id, title, start, room, tone)| {
            let mut row = format!("    ScheduleEvent::new({id:?}, {title:?}, at({start:?}))");

            if values.location {
                row.push_str(&format!("\n        .location({room:?})"));
            }

            if tone != Tone::Neutral {
                row.push_str(&format!("\n        .tone(Tone::{tone:?})"));
            }

            row + ",\n"
        })
        .collect();
    let mut names = vec!["Agenda", "DateTime", "ScheduleEvent", "Tone"];
    let mut calls = String::from("\n    .events(events)");

    if let Some(days) = values.days {
        names.insert(1, "Date");
        calls.push_str(&format!(
            "\n    .date(Date::parse(\"2026-03-16\").expect(\"a valid date\"))\n    .days({days})"
        ));
    }

    if values.page_size != 8 {
        calls.push_str(&format!("\n    .page_size({})", values.page_size));
    }

    if values.selectable {
        calls.push_str(
            "\n    .on_select(|_event, _window, _cx| {\n        // Open the event.\n    })",
        );
    }

    let imports = playground::use_grid(&names);

    format!(
        r#"{imports}

let at = |text| DateTime::parse(text).expect("a valid date");
let events = [
{rows}];

Agenda::new("agenda"){calls}"#
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let mut agenda = Agenda::new((
            "playground-agenda",
            values.days.unwrap_or(0) as usize * 100 + values.page_size,
        ))
        .events(events(values.location))
        .page_size(values.page_size);

        if let Some(days) = values.days {
            let date = Date::parse("2026-03-16").expect("the preview date is valid");

            agenda = agenda.date(date).days(days);
        }

        if values.selectable {
            agenda = agenda.on_select(|_, _, _| {});
        }

        let props = vec![
            playground::segmented(
                "days",
                &DAYS,
                values.days,
                |view: &mut Self, value| view.values.days = value,
                cx,
            ),
            playground::segmented(
                "page_size",
                &PAGE_SIZES,
                values.page_size,
                |view: &mut Self, value| view.values.page_size = value,
                cx,
            ),
            playground::switch(
                "selectable",
                values.selectable,
                false,
                |view: &mut Self, value| view.values.selectable = value,
                cx,
            ),
        ];
        let content = vec![playground::switch(
            "location",
            values.location,
            false,
            |view: &mut Self, value| view.values.location = value,
            cx,
        )];

        playground::frame(
            "agenda-playground",
            div()
                .id("agenda-box")
                .w_full()
                .h(px(360.0))
                .overflow_y_scroll()
                .child(agenda),
            props,
            content,
            values != Values::default(),
            |view: &mut Self, _, _| view.values = Values::default(),
            code(&values),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let code = code(&Values::default());

        assert!(code.starts_with("use grid_gpui::{Agenda, DateTime, ScheduleEvent, Tone};"));
        assert!(!code.contains(".days("));
        assert!(!code.contains(".page_size("));
        assert!(!code.contains(".on_select("));
        assert!(code.contains(".location(\"Room 1\")"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(&Values {
            days: Some(7),
            location: false,
            page_size: 2,
            selectable: true,
        });

        assert!(code.starts_with("use grid_gpui::{Agenda, Date, DateTime, ScheduleEvent, Tone};"));
        assert!(code.contains(".days(7)"));
        assert!(code.contains(".page_size(2)"));
        assert!(code.contains(".on_select("));
        assert!(!code.contains(".location("));
    }
}
