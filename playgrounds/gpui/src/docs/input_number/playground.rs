use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{InputNumber, InputState, Language, Size};

const LABEL: &str = "Price";
const PREFIX: &str = "$";
const VALUE: f64 = 1234.5;

const SIZES: &[(&str, Size)] = &[("sm", Size::Sm), ("md", Size::Md), ("lg", Size::Lg)];
const STEPS: &[(&str, f64)] = &[("0.01", 0.01), ("0.5", 0.5), ("1", 1.0), ("10", 10.0)];
const LOCALES: &[(&str, Language)] = &[("en-US", Language::En), ("pt-BR", Language::PtBr)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    locale: Language,
    locked: bool,
    size: Size,
    step: f64,
}

const INITIAL: Values = Values {
    disabled: false,
    locale: Language::En,
    locked: false,
    size: Size::Md,
    step: 1.0,
};

#[derive(Default)]
struct Texts {
    label: String,
    prefix: String,
    suffix: String,
}

struct Playground {
    field: Entity<InputState>,
    label: Entity<InputState>,
    prefix: Entity<InputState>,
    suffix: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| {
        let field = cx.new(|cx| InputState::new(window, cx));

        field.update(cx, |state, cx| state.set_number(Some(VALUE), window, cx));

        Playground {
            field,
            label: playground::text_state(LABEL, window, cx),
            prefix: playground::text_state(PREFIX, window, cx),
            suffix: playground::text_state("", window, cx),
            values: INITIAL,
        }
    })
    .into()
}

/// Returns the code of a number field with these values, without the ones that are the default.
fn code(values: &Values, texts: &Texts) -> String {
    let mut names = vec!["InputNumber", "InputState"];
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    for (name, text) in [
        ("label", &texts.label),
        ("prefix", &texts.prefix),
        ("suffix", &texts.suffix),
    ] {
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

    if values.step != INITIAL.step {
        call(format!(".step({:?})", values.step));
    }

    if values.locked {
        call(".locked(true)".to_string());
    }

    if values.disabled {
        call(".disabled(true)".to_string());
    }

    names.sort();

    let imports = playground::use_grid(&names);

    format!(
        "{imports}\n\nlet price = cx.new(|cx| InputState::new(window, cx));\n\nprice.update(cx, |state, cx| state.set_number(Some({VALUE:?}), window, cx));\n\nInputNumber::new(\"price\", &price){calls}"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let texts = Texts {
            label: self.label.read(cx).value().to_string(),
            prefix: self.prefix.read(cx).value().to_string(),
            suffix: self.suffix.read(cx).value().to_string(),
        };
        let mut field = InputNumber::new("playground-number", &self.field)
            .locale(values.locale)
            .size(values.size)
            .step(values.step)
            .locked(values.locked)
            .disabled(values.disabled);

        if !texts.label.is_empty() {
            field = field.label(texts.label.clone());
        }

        if !texts.prefix.is_empty() {
            field = field.prefix(texts.prefix.clone());
        }

        if !texts.suffix.is_empty() {
            field = field.suffix(texts.suffix.clone());
        }

        let props = vec![
            playground::segmented(
                "size",
                SIZES,
                values.size,
                |view: &mut Self, value| view.values.size = value,
                cx,
            ),
            playground::select(
                "step",
                STEPS,
                values.step,
                |view: &mut Self, value| view.values.step = value,
                cx,
            ),
            playground::segmented(
                "locale",
                LOCALES,
                values.locale,
                |view: &mut Self, value| view.values.locale = value,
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
            playground::text("prefix", &self.prefix, cx),
            playground::text("suffix", &self.suffix, cx),
        ];
        let is_changed = values != INITIAL
            || texts.label != LABEL
            || texts.prefix != PREFIX
            || !texts.suffix.is_empty();

        playground::frame(
            "input-number-playground",
            div().w(px(280.0)).child(field),
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.field
                    .update(cx, |state, cx| state.set_number(Some(VALUE), window, cx));

                for (state, text) in [(&view.label, LABEL), (&view.prefix, PREFIX), (&view.suffix, "")] {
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

        assert!(code.starts_with("use grid_gpui::{InputNumber, InputState};"));
        assert!(code.ends_with("InputNumber::new(\"price\", &price)"));
    }

    #[test]
    fn changed_values_are_written_and_escaped() {
        let values = Values {
            locale: Language::PtBr,
            step: 0.5,
            ..INITIAL
        };
        let texts = Texts {
            label: "The \"price\"".to_string(),
            ..Texts::default()
        };

        let code = code(&values, &texts);

        assert!(code.starts_with("use grid_gpui::{InputNumber, InputState, Language};"));
        assert!(code.contains(".label(\"The \\\"price\\\"\")"));
        assert!(code.contains(".locale(Language::PtBr)"));
        assert!(code.contains(".step(0.5)"));
    }
}
