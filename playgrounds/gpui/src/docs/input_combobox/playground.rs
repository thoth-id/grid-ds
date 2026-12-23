use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{InputCombobox, InputOption, InputState, Size};

const LABEL: &str = "Country";
const PLACEHOLDER: &str = "Search countries";
const COUNTRIES: [(&str, &str); 5] = [
    ("br", "Brazil"),
    ("ca", "Canada"),
    ("jp", "Japan"),
    ("pt", "Portugal"),
    ("us", "United States"),
];

const SIZES: &[(&str, Size)] = &[("sm", Size::Sm), ("md", Size::Md), ("lg", Size::Lg)];

#[derive(Clone, Copy, Default, PartialEq)]
struct Values {
    disabled: bool,
    locked: bool,
    size: Size,
}

#[derive(Default)]
struct Texts {
    empty: String,
    error: String,
    label: String,
    placeholder: String,
}

struct Playground {
    country: Option<SharedString>,
    empty: Entity<InputState>,
    error: Entity<InputState>,
    label: Entity<InputState>,
    placeholder: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        country: None,
        empty: playground::text_state("", window, cx),
        error: playground::text_state("", window, cx),
        label: playground::text_state(LABEL, window, cx),
        placeholder: playground::text_state(PLACEHOLDER, window, cx),
        values: Values::default(),
    })
    .into()
}

/// Returns the code of a combobox with these values, without the ones that are the default.
fn code(values: &Values, texts: &Texts) -> String {
    let mut names = vec!["InputCombobox", "InputOption"];
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    for (name, text) in [
        ("label", &texts.label),
        ("placeholder", &texts.placeholder),
        ("empty", &texts.empty),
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

    if values.locked {
        call(".locked(true)".to_string());
    }

    if values.disabled {
        call(".disabled(true)".to_string());
    }

    let imports = playground::use_grid(&names);
    let options: String = COUNTRIES
        .iter()
        .map(|(value, label)| format!("\n    InputOption::new({value:?}, {label:?}),"))
        .collect();

    format!(
        "{imports}\n\nlet countries = [{options}\n];\n\n// `country` is an Option<SharedString> of your view.\nInputCombobox::new(\"country\", countries)\n    .value(country.clone()){calls}"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let texts = Texts {
            empty: self.empty.read(cx).value().to_string(),
            error: self.error.read(cx).value().to_string(),
            label: self.label.read(cx).value().to_string(),
            placeholder: self.placeholder.read(cx).value().to_string(),
        };
        let options = COUNTRIES.map(|(value, label)| InputOption::new(value, label));
        let mut combobox = InputCombobox::new("playground-combobox", options)
            .value(self.country.clone())
            .size(values.size)
            .locked(values.locked)
            .disabled(values.disabled)
            .on_value_change(cx.listener(|view, value: &Option<SharedString>, _, cx| {
                view.country = value.clone();
                cx.notify();
            }));

        if !texts.label.is_empty() {
            combobox = combobox.label(texts.label.clone());
        }

        if !texts.placeholder.is_empty() {
            combobox = combobox.placeholder(texts.placeholder.clone());
        }

        if !texts.empty.is_empty() {
            combobox = combobox.empty(texts.empty.clone());
        }

        if !texts.error.is_empty() {
            combobox = combobox.error(texts.error.clone());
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
            playground::text("empty", &self.empty, cx),
            playground::text("error", &self.error, cx),
        ];
        let is_changed = values != Values::default()
            || self.country.is_some()
            || texts.label != LABEL
            || texts.placeholder != PLACEHOLDER
            || !texts.empty.is_empty()
            || !texts.error.is_empty();

        playground::frame(
            "input-combobox-playground",
            div().w(px(280.0)).child(combobox),
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = Values::default();
                view.country = None;

                for (state, text) in [
                    (&view.empty, ""),
                    (&view.error, ""),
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

        assert!(code.starts_with("use grid_gpui::{InputCombobox, InputOption};"));
        assert!(code.ends_with(".value(country.clone())"));
    }

    #[test]
    fn changed_values_are_written_and_escaped() {
        let values = Values {
            disabled: true,
            locked: true,
            size: Size::Lg,
        };
        let texts = Texts {
            empty: "No \"match\"".to_string(),
            ..Texts::default()
        };

        let code = code(&values, &texts);

        assert!(code.starts_with("use grid_gpui::{InputCombobox, InputOption, Size};"));
        assert!(code.contains(".empty(\"No \\\"match\\\"\")"));
        assert!(code.contains(".size(Size::Lg)"));
    }
}
