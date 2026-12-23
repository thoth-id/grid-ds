use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};
use grid_gpui::{Calendar, Date, Language, Weekday};

const FIRST: Date = Date {
    year: 2026,
    month: 12,
    day: 10,
};
const LAST: Date = Date {
    year: 2026,
    month: 12,
    day: 24,
};
const START: Date = Date {
    year: 2026,
    month: 12,
    day: 18,
};

const LOCALES: &[(&str, Language)] = &[("en-US", Language::En), ("pt-BR", Language::PtBr)];
const WEEK_STARTS: &[(&str, Weekday)] = &[("sunday", Weekday::Sunday), ("monday", Weekday::Monday)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    limits: bool,
    locale: Language,
    week_start: Weekday,
}

const INITIAL: Values = Values {
    limits: false,
    locale: Language::En,
    week_start: Weekday::Sunday,
};

struct Playground {
    date: Date,
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        date: START,
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a calendar with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = vec!["Calendar"];
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    if values.locale != Language::En {
        names.push("Language");
        call(format!(".locale(Language::{:?})", values.locale));
    }

    if values.week_start != Weekday::default() {
        names.push("Weekday");
        call(format!(".week_start(Weekday::{:?})", values.week_start));
    }

    if values.limits {
        names.insert(1, "Date");

        for (name, date) in [("min", FIRST), ("max", LAST)] {
            call(format!(
                ".{name}(Date {{ year: {}, month: {}, day: {} }})",
                date.year, date.month, date.day
            ));
        }
    }

    let imports = playground::use_grid(&names);

    format!(
        "{imports}\n\n// `day` is an Option<Date> of your view.\nCalendar::new(\"day\")\n    .value(day){calls}"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let mut calendar = Calendar::new(("playground-calendar", usize::from(values.limits)))
            .value(Some(self.date))
            .locale(values.locale)
            .week_start(values.week_start)
            .on_value_change(cx.listener(|view, value: &Date, _, cx| {
                view.date = *value;
                cx.notify();
            }));

        if values.limits {
            calendar = calendar.min(FIRST).max(LAST);
        }

        let props = vec![
            playground::segmented(
                "locale",
                LOCALES,
                values.locale,
                |view: &mut Self, value| view.values.locale = value,
                cx,
            ),
            playground::segmented(
                "week_start",
                WEEK_STARTS,
                values.week_start,
                |view: &mut Self, value| view.values.week_start = value,
                cx,
            ),
            playground::switch(
                "limits",
                values.limits,
                false,
                |view: &mut Self, value| {
                    view.values.limits = value;

                    if value {
                        view.date = view.date.clamp(Some(FIRST), Some(LAST));
                    }
                },
                cx,
            ),
        ];
        let is_changed = values != INITIAL || self.date != START;

        playground::frame(
            "calendar-playground",
            calendar,
            props,
            Vec::new(),
            is_changed,
            |view: &mut Self, _, _| {
                view.values = INITIAL;
                view.date = START;
            },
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
        let code = code(&INITIAL);

        assert!(code.starts_with("use grid_gpui::Calendar;"));
        assert!(code.ends_with(".value(day)"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            limits: true,
            locale: Language::PtBr,
            week_start: Weekday::Monday,
        };

        let code = code(&values);

        assert!(code.starts_with("use grid_gpui::{Calendar, Date, Language, Weekday};"));
        assert!(code.contains(".min(Date { year: 2026, month: 12, day: 10 })"));
        assert!(code.contains(".week_start(Weekday::Monday)"));
    }
}
