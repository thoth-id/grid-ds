use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Date, DateTime, ScheduleEvent, ScheduleSlot, WeekView, Weekday};

const EVENTS: [(&str, &str, &str, &str); 2] = [
    ("e1", "Paulo Mendes", "2026-03-16T09:00", "2026-03-16T10:00"),
    ("e2", "Ana Lima", "2026-03-18T10:00", "2026-03-18T11:30"),
];

const SLOTS: [(&str, ScheduleSlot); 3] = [
    ("15", ScheduleSlot::Quarter),
    ("30", ScheduleSlot::Half),
    ("60", ScheduleSlot::Hour),
];

const WEEK_STARTS: [(&str, Weekday); 2] = [("sunday", Weekday::Sunday), ("monday", Weekday::Monday)];

const WORK_DAYS: [Weekday; 5] = [
    Weekday::Monday,
    Weekday::Tuesday,
    Weekday::Wednesday,
    Weekday::Thursday,
    Weekday::Friday,
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    all_day_row: bool,
    read_only: bool,
    slot: ScheduleSlot,
    week_start: Weekday,
    work_hours: bool,
}

impl Default for Values {
    fn default() -> Self {
        Self {
            all_day_row: false,
            read_only: false,
            slot: ScheduleSlot::Half,
            week_start: Weekday::Sunday,
            work_hours: false,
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

/// Returns the code of a week view with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let rows: String = EVENTS
        .into_iter()
        .map(|(id, title, start, end)| {
            format!(
                "    ScheduleEvent::new({id:?}, {title:?}, at({start:?}))\n        .end(at({end:?})),\n"
            )
        })
        .collect();
    let mut names = vec!["Date", "DateTime", "ScheduleEvent"];
    let mut calls = String::from(
        "\n    .date(Date::parse(\"2026-03-16\").expect(\"a valid date\"))\n    .end_hour(13)\n    .events(events)\n    .height(px(360.0))",
    );

    if values.all_day_row {
        calls.push_str("\n    .all_day_row(true)");
    }

    if values.read_only {
        calls.push_str("\n    .read_only(true)");
    }

    if values.slot != ScheduleSlot::Half {
        names.push("ScheduleSlot");
        calls.push_str(&format!("\n    .slot(ScheduleSlot::{:?})", values.slot));
    }

    names.push("WeekView");

    if values.week_start != Weekday::Sunday || values.work_hours {
        names.push("Weekday");
    }

    if values.week_start != Weekday::Sunday {
        calls.push_str(&format!(
            "\n    .week_start(Weekday::{:?})",
            values.week_start
        ));
    }

    if values.work_hours {
        let days: String = WORK_DAYS
            .iter()
            .map(|day| format!("\n        Weekday::{day:?},"))
            .collect();

        calls.push_str(&format!(
            "\n    .work_days([{days}\n    ])\n    .work_end(12)\n    .work_start(9)"
        ));
    }

    let imports = playground::use_grid(&names);

    format!(
        r#"use gpui::px;
{imports}

let at = |text| DateTime::parse(text).expect("a valid date");
let events = [
{rows}];

WeekView::new("week"){calls}"#
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let events = EVENTS.map(|(id, title, start, end)| {
            ScheduleEvent::new(id, title, at(start)).end(at(end))
        });
        let mut week = WeekView::new("playground-week")
            .date(Date::parse("2026-03-16").expect("the preview date is valid"))
            .end_hour(13)
            .events(events)
            .height(px(360.0))
            .now(at("2026-03-18T10:20"))
            .all_day_row(values.all_day_row)
            .read_only(values.read_only)
            .slot(values.slot)
            .week_start(values.week_start);

        if values.work_hours {
            week = week.work_days(WORK_DAYS).work_end(12).work_start(9);
        }

        let props = vec![
            playground::segmented(
                "slot",
                &SLOTS,
                values.slot,
                |view: &mut Self, value| view.values.slot = value,
                cx,
            ),
            playground::segmented(
                "week_start",
                &WEEK_STARTS,
                values.week_start,
                |view: &mut Self, value| view.values.week_start = value,
                cx,
            ),
            playground::switch(
                "all_day_row",
                values.all_day_row,
                false,
                |view: &mut Self, value| view.values.all_day_row = value,
                cx,
            ),
            playground::switch(
                "read_only",
                values.read_only,
                false,
                |view: &mut Self, value| view.values.read_only = value,
                cx,
            ),
            playground::switch(
                "work_hours",
                values.work_hours,
                false,
                |view: &mut Self, value| view.values.work_hours = value,
                cx,
            ),
        ];

        playground::wide_frame(
            "week-view-playground",
            div().w_full().child(week),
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

        assert!(code.contains("use grid_gpui::{Date, DateTime, ScheduleEvent, WeekView};"));
        assert!(!code.contains(".slot("));
        assert!(!code.contains(".week_start("));
        assert!(!code.contains(".work_days("));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(&Values {
            all_day_row: true,
            read_only: true,
            slot: ScheduleSlot::Hour,
            week_start: Weekday::Monday,
            work_hours: true,
        });

        assert!(code.contains("ScheduleSlot, WeekView, Weekday};"));
        assert!(code.contains(".week_start(Weekday::Monday)"));
        assert!(code.contains(".slot(ScheduleSlot::Hour)"));
        assert!(code.contains("Weekday::Friday,"));
        assert!(
            code.lines()
                .all(|line| line.starts_with("use ") || line.len() <= 80)
        );
    }
}
