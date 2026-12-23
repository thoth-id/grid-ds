use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Date, DateTime, MonthView, ScheduleEvent, Weekday};

const EVENTS: [(&str, &str, &str); 4] = [
    ("e1", "Ana Lima", "2026-03-10T10:00"),
    ("e2", "Renato Dias", "2026-03-18T08:30"),
    ("e3", "João Pereira", "2026-03-18T09:30"),
    ("e4", "Fernanda Costa", "2026-03-18T11:00"),
];

const MAX_EVENTS: [(&str, usize); 3] = [("1", 1), ("2", 2), ("3", 3)];

const WEEK_STARTS: [(&str, Weekday); 2] = [("0", Weekday::Sunday), ("1", Weekday::Monday)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    max_events: usize,
    week_start: Weekday,
}

impl Default for Values {
    fn default() -> Self {
        Self {
            max_events: 3,
            week_start: Weekday::Sunday,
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

fn at(text: &str) -> DateTime {
    DateTime::parse(text).expect("the preview dates are valid")
}

/// Returns the code of a month view with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let rows: String = EVENTS
        .into_iter()
        .map(|(id, title, start)| {
            format!("    ScheduleEvent::new({id:?}, {title:?}, at({start:?})),\n")
        })
        .collect();
    let mut names = vec!["Date", "DateTime", "MonthView", "ScheduleEvent"];
    let mut calls = String::from(
        "\n    .date(Date::parse(\"2026-03-01\").expect(\"a valid date\"))\n    .events(events)",
    );

    if values.max_events != 3 {
        calls.push_str(&format!("\n    .max_events({})", values.max_events));
    }

    if values.week_start != Weekday::Sunday {
        names.push("Weekday");
        calls.push_str(&format!(
            "\n    .week_start(Weekday::{:?})",
            values.week_start
        ));
    }

    let imports = playground::use_grid(&names);

    format!(
        r#"{imports}

let at = |text| DateTime::parse(text).expect("a valid date");
let events = [
{rows}];

MonthView::new("month"){calls}"#
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let month = MonthView::new("playground-month")
            .date(Date::parse("2026-03-01").expect("the preview date is valid"))
            .events(EVENTS.map(|(id, title, start)| ScheduleEvent::new(id, title, at(start))))
            .now(at("2026-03-18T12:00"))
            .max_events(values.max_events)
            .week_start(values.week_start);
        let props = vec![
            playground::segmented(
                "max_events",
                &MAX_EVENTS,
                values.max_events,
                |view: &mut Self, value| view.values.max_events = value,
                cx,
            ),
            playground::segmented(
                "week_start",
                &WEEK_STARTS,
                values.week_start,
                |view: &mut Self, value| view.values.week_start = value,
                cx,
            ),
        ];

        playground::frame(
            "month-view-playground",
            div()
                .id("month-box")
                .w_full()
                .h(px(600.0))
                .overflow_y_scroll()
                .child(month),
            props,
            Vec::new(),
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

        assert!(code.starts_with("use grid_gpui::{Date, DateTime, MonthView, ScheduleEvent};"));
        assert!(!code.contains(".max_events("));
        assert!(!code.contains(".week_start("));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(&Values {
            max_events: 1,
            week_start: Weekday::Monday,
        });

        assert!(code.contains("ScheduleEvent, Weekday};"));
        assert!(code.contains(".max_events(1)"));
        assert!(code.contains(".week_start(Weekday::Monday)"));
    }
}
