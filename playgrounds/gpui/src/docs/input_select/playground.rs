use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{InputOption, InputSelect, InputState, Size};

const LABEL: &str = "Plan";
const PLACEHOLDER: &str = "Choose a plan";
const PLANS: [(&str, &str); 4] = [
    ("free", "Free"),
    ("pro", "Pro"),
    ("team", "Team"),
    ("business", "Business"),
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
    error: String,
    label: String,
    placeholder: String,
}

struct Playground {
    error: Entity<InputState>,
    label: Entity<InputState>,
    placeholder: Entity<InputState>,
    plan: Option<SharedString>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        error: playground::text_state("", window, cx),
        label: playground::text_state(LABEL, window, cx),
        placeholder: playground::text_state(PLACEHOLDER, window, cx),
        plan: None,
        values: Values::default(),
    })
    .into()
}

/// Returns the code of a list with these values, without the ones that are the default.
fn code(values: &Values, texts: &Texts) -> String {
    let mut names = vec!["InputOption", "InputSelect"];
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    for (name, text) in [
        ("label", &texts.label),
        ("placeholder", &texts.placeholder),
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
    let options: String = PLANS
        .iter()
        .map(|(value, label)| format!("\n    InputOption::new({value:?}, {label:?}),"))
        .collect();

    format!(
        "{imports}\n\nlet plans = [{options}\n];\n\n// `plan` is an Option<SharedString> of your view.\nInputSelect::new(\"plan\", plans)\n    .value(plan.clone()){calls}"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let texts = Texts {
            error: self.error.read(cx).value().to_string(),
            label: self.label.read(cx).value().to_string(),
            placeholder: self.placeholder.read(cx).value().to_string(),
        };
        let options = PLANS.map(|(value, label)| InputOption::new(value, label));
        let mut select = InputSelect::new("playground-select", options)
            .value(self.plan.clone())
            .size(values.size)
            .locked(values.locked)
            .disabled(values.disabled)
            .on_value_change(cx.listener(|view, value: &SharedString, _, cx| {
                view.plan = Some(value.clone());
                cx.notify();
            }));

        if !texts.label.is_empty() {
            select = select.label(texts.label.clone());
        }

        if !texts.placeholder.is_empty() {
            select = select.placeholder(texts.placeholder.clone());
        }

        if !texts.error.is_empty() {
            select = select.error(texts.error.clone());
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
            playground::text("error", &self.error, cx),
        ];
        let is_changed = values != Values::default()
            || self.plan.is_some()
            || texts.label != LABEL
            || texts.placeholder != PLACEHOLDER
            || !texts.error.is_empty();

        playground::frame(
            "input-select-playground",
            div().w(px(280.0)).child(select),
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = Values::default();
                view.plan = None;

                for (state, text) in [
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

        assert!(code.starts_with("use grid_gpui::{InputOption, InputSelect};"));
        assert!(code.ends_with(".value(plan.clone())"));
    }

    #[test]
    fn changed_values_are_written_and_escaped() {
        let values = Values {
            disabled: true,
            locked: true,
            size: Size::Sm,
        };
        let texts = Texts {
            label: "Your \"plan\"".to_string(),
            ..Texts::default()
        };

        let code = code(&values, &texts);

        assert!(code.starts_with("use grid_gpui::{InputOption, InputSelect, Size};"));
        assert!(code.contains(".label(\"Your \\\"plan\\\"\")"));
        assert!(code.contains(".size(Size::Sm)"));
        assert!(code.contains(".locked(true)"));
    }
}
