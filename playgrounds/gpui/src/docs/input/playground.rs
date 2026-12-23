use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{Input, InputState, Size};

const HINT: &str = "Shown on invoices.";
const LABEL: &str = "Project name";
const PLACEHOLDER: &str = "Q4 report";

const SIZES: &[(&str, Size)] = &[("sm", Size::Sm), ("md", Size::Md), ("lg", Size::Lg)];

#[derive(Clone, Copy, Default, PartialEq)]
struct Values {
    disabled: bool,
    locked: bool,
    required: bool,
    size: Size,
}

#[derive(Default)]
struct Texts {
    error: String,
    hint: String,
    label: String,
    placeholder: String,
}

struct Playground {
    error: Entity<InputState>,
    field: Entity<InputState>,
    hint: Entity<InputState>,
    label: Entity<InputState>,
    placeholder: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        error: playground::text_state("", window, cx),
        field: cx.new(|cx| InputState::new(window, cx)),
        hint: playground::text_state(HINT, window, cx),
        label: playground::text_state(LABEL, window, cx),
        placeholder: playground::text_state(PLACEHOLDER, window, cx),
        values: Values::default(),
    })
    .into()
}

/// Returns the code of a field with these values, without the ones that are the default.
fn code(values: &Values, texts: &Texts) -> String {
    let mut names = vec!["Input", "InputState"];
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    for (name, text) in [
        ("label", &texts.label),
        ("placeholder", &texts.placeholder),
        ("hint", &texts.hint),
        ("error", &texts.error),
    ] {
        if !text.is_empty() {
            call(format!(".{name}({text:?})"));
        }
    }

    if values.size != Size::default() {
        names.push("Size");
        call(format!(".size(Size::{:?})", values.size));
    }

    if values.required {
        call(".required(true)".to_string());
    }

    if values.locked {
        call(".locked(true)".to_string());
    }

    if values.disabled {
        call(".disabled(true)".to_string());
    }

    let imports = playground::use_grid(&names);

    format!(
        "{imports}\n\nlet name = cx.new(|cx| InputState::new(window, cx));\n\nInput::new(\"name\", &name){calls}"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let texts = Texts {
            error: self.error.read(cx).value().to_string(),
            hint: self.hint.read(cx).value().to_string(),
            label: self.label.read(cx).value().to_string(),
            placeholder: self.placeholder.read(cx).value().to_string(),
        };
        let mut field = Input::new("playground-input", &self.field)
            .size(values.size)
            .required(values.required)
            .locked(values.locked)
            .disabled(values.disabled)
            .placeholder(texts.placeholder.clone());

        if !texts.label.is_empty() {
            field = field.label(texts.label.clone());
        }

        if !texts.hint.is_empty() {
            field = field.hint(texts.hint.clone());
        }

        if !texts.error.is_empty() {
            field = field.error(texts.error.clone());
        }

        let props = vec![
            playground::segmented(
                "size",
                SIZES,
                values.size,
                |view: &mut Self, value| view.values.size = value,
                cx,
            ),
            playground::switch(
                "required",
                values.required,
                false,
                |view: &mut Self, value| view.values.required = value,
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
            playground::text("hint", &self.hint, cx),
            playground::text("error", &self.error, cx),
        ];
        let is_changed = values != Values::default()
            || texts.label != LABEL
            || texts.placeholder != PLACEHOLDER
            || texts.hint != HINT
            || !texts.error.is_empty();

        playground::frame(
            "input-playground",
            div().w(px(280.0)).child(field),
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = Values::default();

                for (state, text) in [
                    (&view.error, ""),
                    (&view.hint, HINT),
                    (&view.label, LABEL),
                    (&view.placeholder, PLACEHOLDER),
                ] {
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
        let code = code(&Values::default(), &Texts::default());

        assert_eq!(
            code,
            "use grid_gpui::{Input, InputState};\n\nlet name = cx.new(|cx| InputState::new(window, cx));\n\nInput::new(\"name\", &name)"
        );
    }

    #[test]
    fn text_is_escaped_and_types_are_imported() {
        let values = Values {
            disabled: true,
            locked: true,
            required: true,
            size: Size::Lg,
        };
        let texts = Texts {
            label: "Name \"one\"".to_string(),
            ..Texts::default()
        };

        let code = code(&values, &texts);

        assert!(code.starts_with("use grid_gpui::{Input, InputState, Size};"));
        assert!(code.contains(".label(\"Name \\\"one\\\"\")"));
        assert!(code.contains(".size(Size::Lg)"));
        assert!(code.contains(".disabled(true)"));
    }
}
