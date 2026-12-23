use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{Date, InputDate, InputState, Language, Size, Weekday};

const LABEL: &str = "Due date";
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

const SIZES: &[(&str, Size)] = &[("sm", Size::Sm), ("md", Size::Md), ("lg", Size::Lg)];
const LOCALES: &[(&str, Language)] = &[("en-US", Language::En), ("pt-BR", Language::PtBr)];
const WEEK_STARTS: &[(&str, Weekday)] = &[("sunday", Weekday::Sunday), ("monday", Weekday::Monday)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    limits: bool,
    locale: Language,
    locked: bool,
    size: Size,
    week_start: Weekday,
}

const INITIAL: Values = Values {
    disabled: false,
    limits: false,
    locale: Language::En,
    locked: false,
    size: Size::Md,
    week_start: Weekday::Sunday,
};

#[derive(Default)]
struct Texts {
    label: String,
    placeholder: String,
}

struct Playground {
    date: Option<Date>,
    label: Entity<InputState>,
    placeholder: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        date: Some(START),
        label: playground::text_state(LABEL, window, cx),
        placeholder: playground::text_state("", window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a date field with these values, without the ones that are the default.
fn code(values: &Values, texts: &Texts) -> String {
    let mut names = vec!["InputDate"];
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    for (name, text) in [("label", &texts.label), ("placeholder", &texts.placeholder)] {
        if !text.is_empty() {
            call(format!(".{name}({text:?})"));
        }
    }

    if values.locale != Language::En {
        names.push("Language");
        call(format!(".locale(Language::{:?})", values.locale));
    }

    if values.size != Size::default() {
        names.push("Size");
        call(format!(".size(Size::{:?})", values.size));
    }

    if values.week_start != Weekday::default() {
        names.push("Weekday");
        call(format!(".week_start(Weekday::{:?})", values.week_start));
    }

    if values.limits {
        names.insert(0, "Date");

        for (name, date) in [("min", FIRST), ("max", LAST)] {
            call(format!(
                ".{name}(Date {{ year: {}, month: {}, day: {} }})",
                date.year, date.month, date.day
            ));
        }
    }

    if values.locked {
        call(".locked(true)".to_string());
    }

    if values.disabled {
        call(".disabled(true)".to_string());
    }

    let imports = playground::use_grid(&names);

    format!(
        "{imports}\n\n// `date` is an Option<Date> of your view.\nInputDate::new(\"date\")\n    .value(date){calls}"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let texts = Texts {
            label: self.label.read(cx).value().to_string(),
            placeholder: self.placeholder.read(cx).value().to_string(),
        };
        let mut field = InputDate::new("playground-date")
            .value(self.date)
            .locale(values.locale)
            .size(values.size)
            .week_start(values.week_start)
            .locked(values.locked)
            .disabled(values.disabled)
            .on_value_change(cx.listener(|view, value: &Option<Date>, _, cx| {
                view.date = *value;
                cx.notify();
            }));

        if !texts.label.is_empty() {
            field = field.label(texts.label.clone());
        }

        if !texts.placeholder.is_empty() {
            field = field.placeholder(texts.placeholder.clone());
        }

        if values.limits {
            field = field.min(FIRST).max(LAST);
        }

        let props = vec![
            playground::segmented(
                "size",
                SIZES,
                values.size,
                |view: &mut Self, value| view.values.size = value,
                cx,
            ),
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
                |view: &mut Self, value| view.values.limits = value,
                cx,
            ),
            playground::switch(
                "locked",
                values.locked,
                false,
                |view: &mut Self, value| view.values.locked = value,
                cx,
            ),
            playground::switch(
                "disabled",
                values.disabled,
                false,
                |view: &mut Self, value| view.values.disabled = value,
                cx,
            ),
        ];
        let content = vec![
            playground::text("label", &self.label, cx),
            playground::text("placeholder", &self.placeholder, cx),
        ];
        let is_changed = values != INITIAL
            || self.date != Some(START)
            || texts.label != LABEL
            || !texts.placeholder.is_empty();

        playground::frame(
            "input-date-playground",
            div().w(px(280.0)).child(field),
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.date = Some(START);

                for (state, text) in [(&view.label, LABEL), (&view.placeholder, "")] {
                    state.update(cx, |state, cx| state.set_value(text, window, cx));
                }
            },
            code(&values, &texts),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let code = code(&INITIAL, &Texts::default());

        assert!(code.starts_with("use grid_gpui::InputDate;"));
        assert!(code.ends_with(".value(date)"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            limits: true,
            locale: Language::PtBr,
            week_start: Weekday::Monday,
            ..INITIAL
        };
        let texts = Texts {
            label: "Due \"day\"".to_string(),
            ..Texts::default()
        };

        let code = code(&values, &texts);

        assert!(code.starts_with("use grid_gpui::{Date, InputDate, Language, Weekday};"));
        assert!(code.contains(".label(\"Due \\\"day\\\"\")"));
        assert!(code.contains(".min(Date { year: 2026, month: 12, day: 10 })"));
        assert!(code.contains(".week_start(Weekday::Monday)"));
    }
}
