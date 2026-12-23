use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*,
};
use grid_gpui::{InputState, Knob, KnobLayout, KnobSize};

const LABEL: &str = "Gain";

const SIZES: &[(&str, KnobSize)] = &[("sm", KnobSize::Sm), ("md", KnobSize::Md), ("lg", KnobSize::Lg)];

const LAYOUTS: &[(&str, KnobLayout)] =
    &[("stack", KnobLayout::Stack), ("inline", KnobLayout::Inline)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    bipolar: bool,
    disabled: bool,
    layout: KnobLayout,
    show_value: bool,
    size: KnobSize,
    value: f32,
}

const INITIAL: Values = Values {
    bipolar: false,
    disabled: false,
    layout: KnobLayout::Stack,
    show_value: true,
    size: KnobSize::Md,
    value: 60.0,
};

fn first_value(is_bipolar: bool) -> f32 {
    if is_bipolar { -30.0 } else { 60.0 }
}

fn format_pan(value: f32) -> SharedString {
    if value == 0.0 {
        "C".into()
    } else if value < 0.0 {
        format!("L{}", -value).into()
    } else {
        format!("R{value}").into()
    }
}

const FORMAT_PAN: &str = r#"fn format_pan(value: f32) -> SharedString {
    if value == 0.0 {
        "C".into()
    } else if value < 0.0 {
        format!("L{}", -value).into()
    } else {
        format!("R{value}").into()
    }
}"#;

struct Playground {
    label: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        label: playground::text_state(LABEL, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a knob with these values, without the ones that are the default.
fn code(values: &Values, label: &str) -> String {
    let mut names = vec!["Knob"];
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    if label.is_empty() {
        call(format!(".aria_label({LABEL:?})"));
    } else {
        call(format!(".label({label:?})"));
    }

    if values.bipolar {
        call(".bipolar(true)".to_string());
        call(".min(-100.0)".to_string());
        call(".max(100.0)".to_string());
        call(".format(format_pan)".to_string());
    }

    if values.layout != KnobLayout::default() {
        names.push("KnobLayout");
        call(format!(".layout(KnobLayout::{:?})", values.layout));
    }

    if values.size != KnobSize::default() {
        names.push("KnobSize");
        call(format!(".size(KnobSize::{:?})", values.size));
    }

    if !values.show_value {
        call(".show_value(false)".to_string());
    }

    if values.disabled {
        call(".disabled(true)".to_string());
    }

    call(format!(".default_value({:?})", first_value(values.bipolar)));
    call(format!(".value({:?})", first_value(values.bipolar)));
    call(
        ".on_value_change(|value, _, cx| {\n        // Keep `value` and pass it to `.value(..)`.\n    })"
            .to_string(),
    );

    let mut imports = playground::use_grid(&names);
    let mut format = String::new();

    if values.bipolar {
        imports = format!("use gpui::SharedString;\n{imports}");
        format = format!("\n\n{FORMAT_PAN}");
    }

    format!("{imports}{format}\n\nKnob::new(\"gain\"){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let label: SharedString = self.label.read(cx).value();
        let view = cx.entity();
        let knob = Knob::new("playground-knob")
            .bipolar(values.bipolar)
            .min(if values.bipolar { -100.0 } else { 0.0 })
            .layout(values.layout)
            .size(values.size)
            .show_value(values.show_value)
            .disabled(values.disabled)
            .default_value(first_value(values.bipolar))
            .value(values.value)
            .on_value_change(move |value, _, cx| {
                view.update(cx, |view, cx| {
                    view.values.value = value;
                    cx.notify();
                })
            });
        let knob = if values.bipolar {
            knob.format(format_pan)
        } else {
            knob
        };
        let knob = if label.is_empty() {
            knob.aria_label(LABEL)
        } else {
            knob.label(label.clone())
        };
        let props = vec![
            playground::segmented(
                "size",
                SIZES,
                values.size,
                |view: &mut Self, value| view.values.size = value,
                cx,
            ),
            playground::segmented(
                "layout",
                LAYOUTS,
                values.layout,
                |view: &mut Self, value| view.values.layout = value,
                cx,
            ),
            playground::switch(
                "bipolar",
                values.bipolar,
                false,
                // The two ranges start at different values.
                |view: &mut Self, value| {
                    view.values.bipolar = value;
                    view.values.value = first_value(value);
                },
                cx,
            ),
            playground::switch(
                "show_value",
                values.show_value,
                false,
                |view: &mut Self, value| view.values.show_value = value,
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
        let is_changed = values != INITIAL || label != LABEL;

        playground::frame(
            "knob-playground",
            div().child(knob),
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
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
    fn default_props_are_left_out_of_the_code() {
        let code = code(&INITIAL, LABEL);

        assert!(code.starts_with("use grid_gpui::Knob;"));
        assert!(!code.contains(".size("));
        assert!(!code.contains(".layout("));
        assert!(!code.contains(".bipolar("));
    }

    #[test]
    fn a_knob_without_label_keeps_a_name() {
        let code = code(&INITIAL, "");

        assert!(code.contains(".aria_label(\"Gain\")"));
    }

    #[test]
    fn a_bipolar_knob_brings_its_format() {
        let values = Values {
            bipolar: true,
            size: KnobSize::Lg,
            ..INITIAL
        };

        let code = code(&values, LABEL);

        assert!(code.starts_with("use gpui::SharedString;\nuse grid_gpui::{Knob, KnobSize};"));
        assert!(code.contains("fn format_pan"));
        assert!(code.contains(".default_value(-30.0)"));
        assert!(code.contains(".value(-30.0)"));
    }
}
