use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{Date, DateRange, InputDateRange, InputState, Language, Size, Weekday};

const LABEL: &str = "Report period";
const FIRST: Date = Date {
    year: 2026,
    month: 12,
    day: 1,
};
const LAST: Date = Date {
    year: 2026,
    month: 12,
    day: 24,
};
const START: DateRange = DateRange {
    start: Date {
        year: 2026,
        month: 12,
        day: 10,
    },
    end: Date {
        year: 2026,
        month: 12,
        day: 18,
    },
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
    presets: bool,
    size: Size,
    week_start: Weekday,
}

const INITIAL: Values = Values {
    disabled: false,
    limits: false,
    locale: Language::En,
    locked: false,
    presets: true,
    size: Size::Md,
    week_start: Weekday::Sunday,
};

#[derive(Default)]
struct Texts {
    label: String,
    placeholder: String,
}

struct Playground {
    label: Entity<InputState>,
    period: Option<DateRange>,
    placeholder: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        label: playground::text_state(LABEL, window, cx),
        period: Some(START),
        placeholder: playground::text_state("", window, cx),
        values: INITIAL,
    })
    .into()
}

fn date(date: Date) -> String {
    format!(
        "Date {{ year: {}, month: {}, day: {} }}",
        date.year, date.month, date.day
    )
}

/// Returns the code of a date range field with these values, without the ones that are the default.
fn code(values: &Values, texts: &Texts) -> String {
    let mut names = vec!["InputDateRange"];
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    if texts.label.is_empty() {
        call(format!(".aria_label({LABEL:?})"));
    }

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

    if !values.presets {
        call(".show_presets(false)".to_string());
    }

    if values.limits {
        names.insert(0, "Date");

        for (name, limit) in [("min", FIRST), ("max", LAST)] {
            call(format!(".{name}({})", date(limit)));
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
        "{imports}\n\n// `period` is an Option<DateRange> of your view.\nInputDateRange::new(\"period\")\n    .value(period){calls}"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let texts = Texts {
            label: self.label.read(cx).value().to_string(),
            placeholder: self.placeholder.read(cx).value().to_string(),
        };
        let mut field = InputDateRange::new(("playground-range", usize::from(values.limits)))
            .value(self.period)
            .locale(values.locale)
            .size(values.size)
            .week_start(values.week_start)
            .show_presets(values.presets)
            .locked(values.locked)
            .disabled(values.disabled)
            .on_value_change(cx.listener(|view, value: &Option<DateRange>, _, cx| {
                view.period = *value;
                cx.notify();
            }));

        field = if texts.label.is_empty() {
            field.aria_label(LABEL)
        } else {
            field.label(texts.label.clone())
        };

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
                "show_presets",
                values.presets,
                false,
                |view: &mut Self, value| view.values.presets = value,
                cx,
            ),
            playground::switch(
                "limits",
                values.limits,
                false,
                |view: &mut Self, value| {
                    view.values.limits = value;

                    if value {
                        view.period = Some(START);
                    }
                },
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
            || self.period != Some(START)
            || texts.label != LABEL
            || !texts.placeholder.is_empty();

        playground::frame(
            "input-date-range-playground",
            div().w(px(320.0)).child(field),
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.period = Some(START);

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
        let texts = Texts {
            label: LABEL.to_string(),
            ..Texts::default()
        };

        let code = code(&INITIAL, &texts);

        assert!(code.starts_with("use grid_gpui::InputDateRange;"));
        assert!(code.ends_with(".value(period)\n    .label(\"Report period\")"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            limits: true,
            presets: false,
            ..INITIAL
        };

        let code = code(&values, &Texts::default());

        assert!(code.starts_with("use grid_gpui::{Date, InputDateRange};"));
        assert!(code.contains(".aria_label(\"Report period\")"));
        assert!(code.contains(".show_presets(false)"));
        assert!(code.contains(".min(Date { year: 2026, month: 12, day: 1 })"));
    }
}
