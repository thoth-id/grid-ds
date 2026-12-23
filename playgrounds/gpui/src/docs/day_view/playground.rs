use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Date, DateTime, DayView, ScheduleEvent, ScheduleResource, ScheduleSlot};

const EVENTS: [(&str, &str, &str, &str, &str); 2] = [
    ("e1", "Paulo Mendes", "camila", "2026-03-16T09:00", "2026-03-16T10:00"),
    ("e2", "Ana Lima", "andre", "2026-03-16T10:00", "2026-03-16T11:30"),
];

const RESOURCES: [(&str, &str); 2] = [("camila", "Dr. Camila"), ("andre", "Dr. André")];

const SLOTS: [(&str, ScheduleSlot); 3] = [
    ("15", ScheduleSlot::Quarter),
    ("30", ScheduleSlot::Half),
    ("60", ScheduleSlot::Hour),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    all_day_row: bool,
    read_only: bool,
    resources: bool,
    slot: ScheduleSlot,
    work_hours: bool,
}

impl Default for Values {
    fn default() -> Self {
        Self {
            all_day_row: false,
            read_only: false,
            resources: true,
            slot: ScheduleSlot::Half,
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

/// Returns the code of a day view with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let rows: String = EVENTS
        .into_iter()
        .map(|(id, title, resource, start, end)| {
            let resource = if values.resources {
                format!("\n        .resource_id({resource:?})")
            } else {
                String::new()
            };

            format!(
                "    ScheduleEvent::new({id:?}, {title:?}, at({start:?}))\n        .end(at({end:?})){resource},\n"
            )
        })
        .collect();
    let mut names = vec!["Date", "DateTime", "DayView", "ScheduleEvent"];
    let mut calls = String::from(
        "\n    .date(Date::parse(\"2026-03-16\").expect(\"a valid date\"))\n    .end_hour(13)\n    .events(events)\n    .height(px(360.0))",
    );

    if values.all_day_row {
        calls.push_str("\n    .all_day_row(true)");
    }

    if values.read_only {
        calls.push_str("\n    .read_only(true)");
    }

    if values.resources {
        names.push("ScheduleResource");
        calls.push_str("\n    .resources([");

        for (id, name) in RESOURCES {
            calls.push_str(&format!(
                "\n        ScheduleResource::new({id:?}, {name:?}),"
            ));
        }

        calls.push_str("\n    ])");
    }

    if values.slot != ScheduleSlot::Half {
        names.push("ScheduleSlot");
        calls.push_str(&format!("\n    .slot(ScheduleSlot::{:?})", values.slot));
    }

    if values.work_hours {
        calls.push_str("\n    .work_end(12)\n    .work_start(9)");
    }

    let imports = playground::use_grid(&names);

    format!(
        r#"use gpui::px;
{imports}

let at = |text| DateTime::parse(text).expect("a valid date");
let events = [
{rows}];

DayView::new("day"){calls}"#
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let events = EVENTS.map(|(id, title, resource, start, end)| {
            ScheduleEvent::new(id, title, at(start))
                .end(at(end))
                .resource_id(resource)
        });
        let mut day = DayView::new("playground-day")
            .date(Date::parse("2026-03-16").expect("the preview date is valid"))
            .end_hour(13)
            .events(events)
            .height(px(360.0))
            .now(at("2026-03-16T11:40"))
            .all_day_row(values.all_day_row)
            .read_only(values.read_only)
            .slot(values.slot);

        if values.resources {
            day = day.resources(RESOURCES.map(|(id, name)| ScheduleResource::new(id, name)));
        }

        if values.work_hours {
            day = day.work_end(12).work_start(9);
        }

        let props = vec![
            playground::segmented(
                "slot",
                &SLOTS,
                values.slot,
                |view: &mut Self, value| view.values.slot = value,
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
        let content = vec![playground::switch(
            "resources",
            values.resources,
            false,
            |view: &mut Self, value| view.values.resources = value,
            cx,
        )];

        playground::frame(
            "day-view-playground",
            div().w_full().child(day),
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

        assert!(code.contains(
            "use grid_gpui::{Date, DateTime, DayView, ScheduleEvent, ScheduleResource};"
        ));
        assert!(!code.contains(".slot("));
        assert!(!code.contains(".read_only("));
        assert!(!code.contains(".work_start("));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(&Values {
            all_day_row: true,
            read_only: true,
            resources: false,
            slot: ScheduleSlot::Quarter,
            work_hours: true,
        });

        assert!(code.contains("ScheduleSlot};"));
        assert!(code.contains(".slot(ScheduleSlot::Quarter)"));
        assert!(code.contains(".work_start(9)"));
        assert!(!code.contains("resource"));
    }
}
