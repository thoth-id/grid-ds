use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{CheckLayout, Field, InputCheckbox, InputCheckboxOption, InputState};

const LABEL: &str = "Email me the invoices";
const CHANNELS: [(&str, &str, &str); 2] = [
    ("email", "Email", "One message for each invoice."),
    ("sms", "SMS", "Only when a payment fails."),
];

const STATES: &[(&str, BoxState)] = &[
    ("unchecked", BoxState::Unchecked),
    ("checked", BoxState::Checked),
    ("mixed", BoxState::Mixed),
];
const LAYOUTS: &[(&str, CheckLayout)] = &[("list", CheckLayout::List), ("cells", CheckLayout::Cells)];

#[derive(Clone, Copy, PartialEq)]
enum BoxState {
    Checked,
    Mixed,
    Unchecked,
}

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    layout: CheckLayout,
    locked: bool,
    options: bool,
    state: BoxState,
}

const INITIAL: Values = Values {
    disabled: false,
    layout: CheckLayout::List,
    locked: false,
    options: false,
    state: BoxState::Checked,
};

struct Playground {
    chosen: Vec<SharedString>,
    label: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        chosen: vec!["email".into()],
        label: playground::text_state(LABEL, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a box with these values, without the ones that are the default.
fn code(values: &Values, label: &str) -> String {
    let mut names = Vec::new();
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));
    let mut setup = String::new();

    if values.options && values.layout == CheckLayout::Cells {
        names.push("CheckLayout");
        call(".layout(CheckLayout::Cells)".to_string());
    }

    names.push("InputCheckbox");

    if !label.is_empty() {
        call(format!(".label({label:?})"));
    }

    let mut field = None;

    if values.options {
        names.push("InputCheckboxOption");

        let options: String = CHANNELS
            .iter()
            .map(|(value, label, description)| {
                format!(
                    "\n    InputCheckboxOption::new({value:?}, {label:?})\n        .description({description:?}),"
                )
            })
            .collect();

        setup = format!("let channels = [{options}\n];\n\n// `chosen` is a Vec<SharedString> of your view.\n");
        call(".options(channels)".to_string());
        call(".value(chosen.clone())".to_string());

        if !label.is_empty() {
            names.insert(names.len() - 2, "Field");
            field = Some(format!("Field::new().label({label:?})"));
        }
    } else if values.state == BoxState::Checked {
        call(".checked(true)".to_string());
    } else if values.state == BoxState::Mixed {
        call(".indeterminate(true)".to_string());
    }

    if values.locked {
        call(".locked(true)".to_string());
    }

    if values.disabled {
        call(".disabled(true)".to_string());
    }

    names.sort();

    let imports = playground::use_grid(&names);
    let checkbox = format!("InputCheckbox::new(\"choice\"){calls}");
    let element = match field {
        Some(field) => {
            let checkbox = checkbox.replace('\n', "\n    ");

            format!("{field}.child(\n    {checkbox},\n)")
        }
        None => checkbox,
    };

    format!("{imports}\n\n{setup}{element}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let label: SharedString = self.label.read(cx).value();
        let view = cx.entity();
        let mut checkbox = InputCheckbox::new("playground-checkbox")
            .locked(values.locked)
            .disabled(values.disabled);

        if !label.is_empty() {
            checkbox = checkbox.label(label.clone());
        }

        let preview = if values.options {
            let options = CHANNELS.map(|(value, label, description)| {
                InputCheckboxOption::new(value, label).description(description)
            });
            let checkbox = checkbox
                .layout(values.layout)
                .options(options)
                .value(self.chosen.clone())
                .on_value_change(cx.listener(|view, chosen: &[SharedString], _, cx| {
                    view.chosen = chosen.to_vec();
                    cx.notify();
                }));

            let group = div().w(px(420.0));

            if label.is_empty() {
                group.child(checkbox)
            } else {
                group.child(Field::new().label(label.clone()).child(checkbox))
            }
        } else {
            div().child(
                checkbox
                    .checked(values.state == BoxState::Checked)
                    .indeterminate(values.state == BoxState::Mixed)
                    .on_checked_change(move |checked, _, cx| {
                        view.update(cx, |view, cx| {
                            view.values.state = if checked {
                                BoxState::Checked
                            } else {
                                BoxState::Unchecked
                            };
                            cx.notify();
                        })
                    }),
            )
        };
        let mut props = Vec::new();

        if !values.options {
            props.push(playground::select(
                "state",
                STATES,
                values.state,
                |view: &mut Self, value| view.values.state = value,
                cx,
            ));
        }

        props.push(playground::switch(
            "options",
            values.options,
            false,
            |view: &mut Self, value| view.values.options = value,
            cx,
        ));

        if values.options {
            props.push(playground::segmented(
                "layout",
                LAYOUTS,
                values.layout,
                |view: &mut Self, value| view.values.layout = value,
                cx,
            ));
        }

        props.push(playground::switch(
            "locked",
            values.locked,
            false,
            |view: &mut Self, value| view.values.locked = value,
            cx,
        ));
        props.push(playground::switch(
            "disabled",
            values.disabled,
            false,
            |view: &mut Self, value| view.values.disabled = value,
            cx,
        ));

        let content = vec![playground::text("label", &self.label, cx)];
        let is_changed = values != INITIAL || label != LABEL;

        playground::frame(
            "input-checkbox-playground",
            preview,
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.chosen = vec!["email".into()];
                view.label
                    .update(cx, |label, cx| label.set_value(LABEL, window, cx));
            },
            code(&values, &label),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const UNCHECKED: Values = Values {
        state: BoxState::Unchecked,
        ..INITIAL
    };

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let code = code(&UNCHECKED, "");

        assert_eq!(
            code,
            "use grid_gpui::InputCheckbox;\n\nInputCheckbox::new(\"choice\")"
        );
    }

    #[test]
    fn a_group_imports_its_types_and_escapes_the_label() {
        let values = Values {
            layout: CheckLayout::Cells,
            options: true,
            ..UNCHECKED
        };

        let code = code(&values, "Tell \"me\"");

        assert!(code.starts_with(
            "use grid_gpui::{CheckLayout, Field, InputCheckbox, InputCheckboxOption};"
        ));
        assert!(code.contains(".label(\"Tell \\\"me\\\"\")"));
        assert!(code.contains(".layout(CheckLayout::Cells)"));
        assert!(code.contains("Field::new().label(\"Tell \\\"me\\\"\").child(\n    InputCheckbox::new"));
        assert!(!code.contains("checked(true)"));
    }
}
