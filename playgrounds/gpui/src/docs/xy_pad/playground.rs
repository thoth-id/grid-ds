use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*,
};
use grid_gpui::{InputState, XyPad, XyValue};

const X_LABEL: &str = "Pan";
const Y_LABEL: &str = "Send";

const SIZES: &[(&str, f32)] = &[("160", 160.0), ("200", 200.0), ("280", 280.0)];

const START: XyValue = XyValue { x: -30.0, y: 25.0 };

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    show_value: bool,
    size: f32,
}

const INITIAL: Values = Values {
    disabled: false,
    show_value: true,
    size: 200.0,
};

struct Playground {
    point: XyValue,
    values: Values,
    x_label: Entity<InputState>,
    y_label: Entity<InputState>,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        point: START,
        values: INITIAL,
        x_label: playground::text_state(X_LABEL, window, cx),
        y_label: playground::text_state(Y_LABEL, window, cx),
    })
    .into()
}

/// Returns the code of a pad with these values, without the ones that are the default.
fn code(values: &Values, x_label: &str, y_label: &str) -> String {
    let names = ["XyPad", "XyValue"];
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    if !x_label.is_empty() && x_label != X_LABEL {
        call(format!(".x_label({x_label:?})"));
    }

    if !y_label.is_empty() && y_label != Y_LABEL {
        call(format!(".y_label({y_label:?})"));
    }

    if values.size != 200.0 {
        call(format!(".size({:?})", values.size));
    }

    if !values.show_value {
        call(".show_value(false)".to_string());
    }

    if values.disabled {
        call(".disabled(true)".to_string());
    }

    call(format!(".default_value({START:?})"));
    call(format!(".value({START:?})"));
    call(
        ".on_value_change(|value, _, cx| {\n        // Keep `value` and pass it to `.value(..)`.\n    })"
            .to_string(),
    );

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nXyPad::new(\"pad\"){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let x_label: SharedString = self.x_label.read(cx).value();
        let y_label: SharedString = self.y_label.read(cx).value();
        let view = cx.entity();
        let pad = XyPad::new("playground-pad")
            .size(values.size)
            .show_value(values.show_value)
            .disabled(values.disabled)
            .default_value(START)
            .value(self.point)
            .on_value_change(move |point, _, cx| {
                view.update(cx, |view, cx| {
                    view.point = point;
                    cx.notify();
                })
            });
        let pad = if x_label.is_empty() {
            pad
        } else {
            pad.x_label(x_label.clone())
        };
        let pad = if y_label.is_empty() {
            pad
        } else {
            pad.y_label(y_label.clone())
        };
        let props = vec![
            playground::segmented(
                "size",
                SIZES,
                values.size,
                |view: &mut Self, value| view.values.size = value,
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
        let content = vec![
            playground::text("x_label", &self.x_label, cx),
            playground::text("y_label", &self.y_label, cx),
        ];
        let is_changed =
            values != INITIAL || self.point != START || x_label != X_LABEL || y_label != Y_LABEL;

        playground::frame(
            "xy-pad-playground",
            div().child(pad),
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.point = START;
                view.x_label
                    .update(cx, |label, cx| label.set_value(X_LABEL, window, cx));
                view.y_label
                    .update(cx, |label, cx| label.set_value(Y_LABEL, window, cx));
            },
            code(&values, &x_label, &y_label),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let code = code(&INITIAL, X_LABEL, Y_LABEL);

        assert!(code.starts_with("use grid_gpui::{XyPad, XyValue};"));
        assert!(!code.contains("_label("));
        assert!(!code.contains(".size("));
    }

    #[test]
    fn a_new_name_is_written() {
        let code = code(&INITIAL, "Cutoff", "");

        assert!(code.contains(".x_label(\"Cutoff\")"));
        assert!(!code.contains(".y_label("));
    }
}
