use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{Date, DateTime, ScheduleToolbar, ScheduleView, Weekday};

const AGENDA_DAYS: [(&str, u32); 2] = [("7", 7), ("14", 14)];

const VIEWS: [(&str, bool); 2] = [("all", false), ("day and week", true)];

const WEEK_STARTS: [(&str, Weekday); 2] = [("0", Weekday::Sunday), ("1", Weekday::Monday)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    agenda_days: u32,
    day_and_week: bool,
    week_start: Weekday,
}

impl Default for Values {
    fn default() -> Self {
        Self {
            agenda_days: 14,
            day_and_week: false,
            week_start: Weekday::Sunday,
        }
    }
}

struct Playground {
    date: Date,
    values: Values,
    view: ScheduleView,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        date: now().date,
        values: Values::default(),
        view: ScheduleView::Week,
    })
    .into()
}

fn now() -> DateTime {
    DateTime::parse("2026-03-18T10:20").expect("the preview date is valid")
}

/// Returns the code of a toolbar with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = vec!["ScheduleToolbar"];
    let mut calls = String::from("\n    .date(self.date)\n    .view(self.view)");

    if values.agenda_days != 14 {
        calls.push_str(&format!("\n    .agenda_days({})", values.agenda_days));
    }

    if values.day_and_week {
        names.push("ScheduleView");
        calls.push_str("\n    .views([ScheduleView::Day, ScheduleView::Week])");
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

let view = cx.entity();
let on_view = view.clone();

ScheduleToolbar::new("calendar"){calls}
    .on_date_change(move |date, _, cx| {{
        view.update(cx, |page, cx| {{
            page.date = *date;
            cx.notify();
        }})
    }})
    .on_view_change(move |next, _, cx| {{
        on_view.update(cx, |page, cx| {{
            page.view = *next;
            cx.notify();
        }})
    }})"#
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let (on_date, on_view) = (cx.entity(), cx.entity());
        let mut toolbar = ScheduleToolbar::new("playground-toolbar")
            .agenda_days(values.agenda_days)
            .date(self.date)
            .now(now())
            .view(self.view)
            .week_start(values.week_start)
            .on_date_change(move |date, _, cx| {
                let date = *date;

                on_date.update(cx, |view, cx| {
                    view.date = date;
                    cx.notify();
                })
            })
            .on_view_change(move |next, _, cx| {
                let next = *next;

                on_view.update(cx, |view, cx| {
                    view.view = next;
                    cx.notify();
                })
            });

        if values.day_and_week {
            toolbar = toolbar.views([ScheduleView::Day, ScheduleView::Week]);
        }

        let props = vec![
            playground::segmented(
                "views",
                &VIEWS,
                values.day_and_week,
                |view: &mut Self, value| {
                    view.values.day_and_week = value;

                    let is_offered = matches!(view.view, ScheduleView::Day | ScheduleView::Week);

                    if value && !is_offered {
                        view.view = ScheduleView::Week;
                    }
                },
                cx,
            ),
            playground::segmented(
                "week_start",
                &WEEK_STARTS,
                values.week_start,
                |view: &mut Self, value| view.values.week_start = value,
                cx,
            ),
            playground::segmented(
                "agenda_days",
                &AGENDA_DAYS,
                values.agenda_days,
                |view: &mut Self, value| view.values.agenda_days = value,
                cx,
            ),
        ];

        playground::frame(
            "schedule-toolbar-playground",
            div().w_full().child(toolbar),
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

        assert!(code.starts_with("use grid_gpui::ScheduleToolbar;"));
        assert!(!code.contains(".views("));
        assert!(!code.contains(".agenda_days("));
        assert!(!code.contains(".week_start("));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(&Values {
            agenda_days: 7,
            day_and_week: true,
            week_start: Weekday::Monday,
        });

        assert!(code.starts_with("use grid_gpui::{ScheduleToolbar, ScheduleView, Weekday};"));
        assert!(code.contains(".agenda_days(7)"));
        assert!(code.contains(".week_start(Weekday::Monday)"));
    }
}
