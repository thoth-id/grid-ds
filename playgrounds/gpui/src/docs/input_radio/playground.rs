use crate::playground;
use gpui::{
    AnyView, App, AppContext, Axis, Context, Entity, IntoElement, Render, SharedString, Window,
    div, prelude::*, px,
};
use grid_gpui::{CheckLayout, Field, InputRadio, InputRadioOption, InputState};

const LABEL: &str = "Delivery";
const OPTIONS: [(&str, &str, &str); 3] = [
    ("standard", "Standard", "Three to five days."),
    ("express", "Express", "The next day."),
    ("pickup", "Pickup", "At the counter."),
];

const LAYOUTS: &[(&str, CheckLayout)] = &[("list", CheckLayout::List), ("cells", CheckLayout::Cells)];
const ORIENTATIONS: &[(&str, Axis)] = &[("vertical", Axis::Vertical), ("horizontal", Axis::Horizontal)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    descriptions: bool,
    disabled: bool,
    layout: CheckLayout,
    locked: bool,
    orientation: Axis,
}

const INITIAL: Values = Values {
    descriptions: false,
    disabled: false,
    layout: CheckLayout::List,
    locked: false,
    orientation: Axis::Vertical,
};

struct Playground {
    chosen: SharedString,
    label: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        chosen: "standard".into(),
        label: playground::text_state(LABEL, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a group with these values, without the ones that are the default.
fn code(values: &Values, label: &str) -> String {
    let mut names = vec!["InputRadio", "InputRadioOption"];
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n        {text}"));
    let mut uses_axis = false;

    if values.layout == CheckLayout::Cells {
        names.insert(0, "CheckLayout");
        call(".layout(CheckLayout::Cells)".to_string());
    } else if values.orientation == Axis::Horizontal {
        uses_axis = true;
        call(".orientation(Axis::Horizontal)".to_string());
    }

    if values.locked {
        call(".locked(true)".to_string());
    }

    if values.disabled {
        call(".disabled(true)".to_string());
    }

    let mut field = String::new();

    if !label.is_empty() {
        names.insert(names.len() - 2, "Field");
        call(format!(".label({label:?})"));
        field = format!(".label({label:?})");
    }

    names.sort();

    let options: String = OPTIONS
        .iter()
        .map(|(value, label, description)| {
            let description = if values.descriptions {
                format!("\n        .description({description:?})")
            } else {
                String::new()
            };

            format!("\n    InputRadioOption::new({value:?}, {label:?}){description},")
        })
        .collect();
    let gpui_import = if uses_axis { "use gpui::Axis;\n" } else { "" };
    let imports = playground::use_grid(&names);
    let radio = format!(
        "InputRadio::new(\"delivery\")\n        .options(options)\n        .value(chosen.clone()){calls}"
    );
    let element = if label.is_empty() {
        radio
    } else {
        format!("Field::new(){field}.child(\n    {radio},\n)")
    };

    format!(
        "{gpui_import}{imports}\n\nlet options = [{options}\n];\n\n// `chosen` is a SharedString of your view.\n{element}"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let label: SharedString = self.label.read(cx).value();
        let options = OPTIONS.map(|(value, label, description)| {
            let option = InputRadioOption::new(value, label);

            if values.descriptions {
                option.description(description)
            } else {
                option
            }
        });
        let mut radio = InputRadio::new("playground-radio")
            .options(options)
            .value(self.chosen.clone())
            .layout(values.layout)
            .orientation(values.orientation)
            .locked(values.locked)
            .disabled(values.disabled)
            .on_value_change(cx.listener(|view, value: &SharedString, _, cx| {
                view.chosen = value.clone();
                cx.notify();
            }));
        let width = if values.layout == CheckLayout::Cells {
            px(420.0)
        } else {
            px(320.0)
        };
        let preview = if label.is_empty() {
            div().w(width).child(radio)
        } else {
            radio = radio.label(label.clone());

            div()
                .w(width)
                .child(Field::new().label(label.clone()).child(radio))
        };
        let mut props = vec![playground::segmented(
            "layout",
            LAYOUTS,
            values.layout,
            |view: &mut Self, value| view.values.layout = value,
            cx,
        )];

        if values.layout == CheckLayout::List {
            props.push(playground::select(
                "orientation",
                ORIENTATIONS,
                values.orientation,
                |view: &mut Self, value| view.values.orientation = value,
                cx,
            ));
        }

        props.push(playground::switch(
            "descriptions",
            values.descriptions,
            false,
            |view: &mut Self, value| view.values.descriptions = value,
            cx,
        ));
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
            "input-radio-playground",
            preview,
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.chosen = "standard".into();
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

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let code = code(&INITIAL, "");

        assert!(code.starts_with("use grid_gpui::{InputRadio, InputRadioOption};"));
        assert!(code.ends_with(".value(chosen.clone())"));
        assert!(!code.contains("description"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            orientation: Axis::Horizontal,
            ..INITIAL
        };

        let code = code(&values, "Ship \"it\"");

        assert!(code.starts_with(
            "use gpui::Axis;\nuse grid_gpui::{Field, InputRadio, InputRadioOption};"
        ));
        assert!(code.contains(".orientation(Axis::Horizontal)"));
        assert!(code.contains("Field::new().label(\"Ship \\\"it\\\"\").child("));
    }
}
