use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{InputMultiSelect, InputOption, InputState, Size};

const LABEL: &str = "Teams";
const PLACEHOLDER: &str = "Add a team";

const TEAMS: [(&str, &str); 4] = [
    ("design", "Design"),
    ("engineering", "Engineering"),
    ("finance", "Finance"),
    ("legal", "Legal"),
];
const SIZES: &[(&str, Size)] = &[("sm", Size::Sm), ("md", Size::Md), ("lg", Size::Lg)];
const LIMITS: &[(&str, usize)] = &[("none", 0), ("2", 2), ("3", 3)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    creatable: bool,
    disabled: bool,
    locked: bool,
    max: usize,
    size: Size,
}

const INITIAL: Values = Values {
    creatable: false,
    disabled: false,
    locked: false,
    max: 0,
    size: Size::Md,
};

#[derive(Default)]
struct Texts {
    label: String,
    placeholder: String,
}

struct Playground {
    label: Entity<InputState>,
    placeholder: Entity<InputState>,
    teams: Vec<SharedString>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        label: playground::text_state(LABEL, window, cx),
        placeholder: playground::text_state(PLACEHOLDER, window, cx),
        teams: Vec::new(),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a tags field with these values, without the ones that are the default.
fn code(values: &Values, texts: &Texts) -> String {
    let mut names = vec!["InputMultiSelect", "InputOption"];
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

    if values.size != Size::default() {
        names.push("Size");
        call(format!(".size(Size::{:?})", values.size));
    }

    if values.max > 0 {
        call(format!(".max({})", values.max));
    }

    for (name, value) in [
        ("creatable", values.creatable),
        ("locked", values.locked),
        ("disabled", values.disabled),
    ] {
        if value {
            call(format!(".{name}(true)"));
        }
    }

    let imports = playground::use_grid(&names);
    let options: String = TEAMS
        .iter()
        .map(|(value, label)| format!("\n    InputOption::new({value:?}, {label:?}),"))
        .collect();

    format!(
        "{imports}\n\nlet teams = [{options}\n];\n\n// `chosen` is a Vec<SharedString> of your view.\nInputMultiSelect::new(\"teams\", teams)\n    .value(chosen){calls}"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let texts = Texts {
            label: self.label.read(cx).value().to_string(),
            placeholder: self.placeholder.read(cx).value().to_string(),
        };
        let options = TEAMS.map(|(value, label)| InputOption::new(value, label));
        let mut field = InputMultiSelect::new("playground-teams", options)
            .value(self.teams.clone())
            .creatable(values.creatable)
            .size(values.size)
            .locked(values.locked)
            .disabled(values.disabled)
            .on_value_change(cx.listener(|view, value: &Vec<SharedString>, _, cx| {
                view.teams = value.clone();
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

        if values.max > 0 {
            field = field.max(values.max);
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
                "max",
                LIMITS,
                values.max,
                |view: &mut Self, value| view.values.max = value,
                cx,
            ),
            playground::switch(
                "creatable",
                values.creatable,
                false,
                |view: &mut Self, value| view.values.creatable = value,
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
            || !self.teams.is_empty()
            || texts.label != LABEL
            || texts.placeholder != PLACEHOLDER;

        playground::frame(
            "input-multi-select-playground",
            div().w(px(320.0)).child(field),
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.teams.clear();

                for (state, text) in [(&view.label, LABEL), (&view.placeholder, PLACEHOLDER)] {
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

        assert!(code.starts_with("use grid_gpui::{InputMultiSelect, InputOption};"));
        assert!(code.ends_with(".value(chosen)\n    .label(\"Teams\")"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            creatable: true,
            max: 3,
            size: Size::Sm,
            ..INITIAL
        };

        let code = code(&values, &Texts::default());

        assert!(code.starts_with("use grid_gpui::{InputMultiSelect, InputOption, Size};"));
        assert!(code.contains(".aria_label(\"Teams\")"));
        assert!(code.contains(".max(3)"));
        assert!(code.contains(".creatable(true)"));
    }
}
