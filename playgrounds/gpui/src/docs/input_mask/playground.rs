use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{InputMask, InputState, MaskDefinition, Size};

const LABEL: &str = "Document";
/// The accessible name while the label is empty.
const NAME: &str = "Document";

#[derive(Clone, Copy, Debug, PartialEq)]
enum Choice {
    Cpf,
    Cnpj,
    Cep,
    Phone,
    Plate,
    Date,
}

const CHOICES: &[(&str, Choice)] = &[
    ("cpf", Choice::Cpf),
    ("cnpj", Choice::Cnpj),
    ("cep", Choice::Cep),
    ("phone", Choice::Phone),
    ("plate", Choice::Plate),
    ("date", Choice::Date),
];
const SAMPLES: [&str; 6] = [
    "52998224725",
    "11222333000181",
    "01310100",
    "11912345678",
    "BRA2E19",
    "18122026",
];
const SIZES: &[(&str, Size)] = &[("sm", Size::Sm), ("md", Size::Md), ("lg", Size::Lg)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    locked: bool,
    mask: Choice,
    required: bool,
    size: Size,
}

const INITIAL: Values = Values {
    disabled: false,
    locked: false,
    mask: Choice::Cpf,
    required: false,
    size: Size::Md,
};

struct Playground {
    label: Entity<InputState>,
    /// One per mask, so a change of mask does not reformat the value of another.
    states: Vec<Entity<InputState>>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        label: playground::text_state(LABEL, window, cx),
        states: SAMPLES
            .iter()
            .map(|sample| playground::text_state(sample, window, cx))
            .collect(),
        values: INITIAL,
    })
    .into()
}

fn definition(choice: Choice) -> MaskDefinition {
    match choice {
        Choice::Cep => MaskDefinition::cep(),
        Choice::Cnpj => MaskDefinition::cnpj(),
        Choice::Cpf => MaskDefinition::cpf(),
        Choice::Date => MaskDefinition::new("00/00/0000"),
        Choice::Phone => MaskDefinition::phone(),
        Choice::Plate => MaskDefinition::new("AAA-0A00").uppercase(true),
    }
}

/// Returns the mask as the code writes it, and whether it needs `MaskDefinition`.
fn written(choice: Choice) -> (&'static str, bool) {
    match choice {
        Choice::Cep => ("MaskDefinition::cep()", true),
        Choice::Cnpj => ("MaskDefinition::cnpj()", true),
        Choice::Cpf => ("MaskDefinition::cpf()", true),
        Choice::Date => ("\"00/00/0000\"", false),
        Choice::Phone => ("MaskDefinition::phone()", true),
        Choice::Plate => ("MaskDefinition::new(\"AAA-0A00\").uppercase(true)", true),
    }
}

/// Returns the code of a masked field with these values, without the ones that are the default.
fn code(values: &Values, label: &str) -> String {
    let (mask, needs_definition) = written(values.mask);
    let mut names = vec!["InputMask"];
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    if needs_definition {
        names.push("MaskDefinition");
    }

    if label.is_empty() {
        call(format!(".aria_label({NAME:?})"));
    } else {
        call(format!(".label({label:?})"));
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

    let mut new = format!("InputMask::new(\"document\", &document, {mask})");

    if new.len() > 80 {
        new = format!("InputMask::new(\n    \"document\",\n    &document,\n    {mask},\n)");
    }

    format!("{imports}\n\n// `document` is an Entity<InputState> of your view.\n{new}{calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let label = self.label.read(cx).value().to_string();
        let index = values.mask as usize;
        let mut field = InputMask::new(
            ("playground-mask", index),
            &self.states[index],
            definition(values.mask),
        )
        .size(values.size)
        .required(values.required)
        .locked(values.locked)
        .disabled(values.disabled);

        field = if label.is_empty() {
            field.aria_label(NAME)
        } else {
            field.label(label.clone())
        };

        let props = vec![
            playground::select(
                "mask",
                CHOICES,
                values.mask,
                |view: &mut Self, value| view.values.mask = value,
                cx,
            ),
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
        let content = vec![playground::text("label", &self.label, cx)];
        let is_changed = values != INITIAL
            || label != LABEL
            || self
                .states
                .iter()
                .zip(SAMPLES)
                .any(|(state, sample)| state.read(cx).value() != sample);

        playground::frame(
            "input-mask-playground",
            div().w(px(280.0)).child(field),
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;

                view.label
                    .update(cx, |state, cx| state.set_value(LABEL, window, cx));

                for (state, sample) in view.states.iter().zip(SAMPLES) {
                    state.update(cx, |state, cx| state.set_value(sample, window, cx));
                }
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
        let code = code(&INITIAL, LABEL);

        assert!(code.starts_with("use grid_gpui::{InputMask, MaskDefinition};"));
        assert!(code.ends_with("MaskDefinition::cpf())\n    .label(\"Document\")"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            mask: Choice::Date,
            size: Size::Lg,
            ..INITIAL
        };

        let code = code(&values, "");

        assert!(code.starts_with("use grid_gpui::{InputMask, Size};"));
        assert!(code.contains("\"00/00/0000\")"));
        assert!(code.contains(".aria_label(\"Document\")"));
        assert!(code.contains(".size(Size::Lg)"));
    }
}
