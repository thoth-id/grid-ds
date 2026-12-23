use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Field, InputSlider};

const STEPS: &[(&str, f32)] = &[("1", 1.0), ("10", 10.0)];
const ERROR: &str = "Keep it at 30 or more.";
const FIRST: f32 = 20.0;

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    error: bool,
    format: bool,
    locked: bool,
    show_value: bool,
    step: f32,
}

const INITIAL: Values = Values {
    disabled: false,
    error: false,
    format: false,
    locked: false,
    show_value: true,
    step: 1.0,
};

struct Playground {
    opacity: f32,
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        opacity: FIRST,
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a slider with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut calls = vec![".label(\"Opacity\")".to_string()];
    let mut names = vec!["InputSlider"];

    if values.step != 1.0 {
        calls.push(format!(".step({:.1})", values.step));
    }

    calls.push(format!(".value({FIRST:.1})"));

    if values.format {
        calls.push(".format(|value| format!(\"{value}%\").into())".into());
    }

    if !values.show_value {
        calls.push(".show_value(false)".into());
    }

    if values.locked {
        calls.push(".locked(true)".into());
    }

    if values.disabled {
        calls.push(".disabled(true)".into());
    }

    calls.push(
        ".on_value_change(|value, _, cx| {\n        // Keep `value` as the current one.\n    })"
            .into(),
    );

    let calls: String = calls.iter().map(|call| format!("\n    {call}")).collect();
    let mut slider = format!("InputSlider::new(\"opacity\"){calls}");

    if values.error {
        names.insert(0, "Field");
        slider = format!(
            "Field::new().error({ERROR:?}).child(\n    {},\n)",
            slider.replace('\n', "\n    ")
        );
    }

    format!("{}\n\n{slider}", playground::use_grid(&names))
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let view = cx.entity();
        let slider = InputSlider::new("playground-slider")
            .label("Opacity")
            .step(values.step)
            .value(self.opacity)
            .show_value(values.show_value)
            .locked(values.locked)
            .disabled(values.disabled)
            .on_value_change(move |value, _, cx| {
                view.update(cx, |view, cx| {
                    view.opacity = value;
                    cx.notify();
                })
            })
            .when(values.format, |slider| {
                slider.format(|value| format!("{value}%").into())
            });
        let preview = if values.error {
            Field::new().error(ERROR).child(slider).into_any_element()
        } else {
            slider.into_any_element()
        };
        let props = vec![
            playground::segmented(
                "step",
                STEPS,
                values.step,
                |view: &mut Self, value| view.values.step = value,
                cx,
            ),
            playground::switch(
                "format",
                values.format,
                false,
                |view: &mut Self, value| view.values.format = value,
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
                "error",
                values.error,
                false,
                |view: &mut Self, value| view.values.error = value,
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

        playground::frame(
            "input-slider-playground",
            div().w_full().max_w(px(360.0)).child(preview),
            props,
            Vec::new(),
            values != INITIAL || self.opacity != FIRST,
            |view: &mut Self, _, _| {
                view.values = INITIAL;
                view.opacity = FIRST;
            },
            code(&values),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn defaults_are_left_out_of_the_code() {
        let code = code(&INITIAL);

        assert!(code.starts_with("use grid_gpui::InputSlider;"));
        assert!(!code.contains(".step("));
        assert!(!code.contains(".show_value("));
        assert!(!code.contains(".locked("));
        assert!(!code.contains(".disabled("));
        assert!(!code.contains(".format("));
    }

    #[test]
    fn an_error_wraps_the_slider_in_an_imported_field() {
        let code = code(&Values {
            error: true,
            ..INITIAL
        });

        assert!(code.starts_with("use grid_gpui::{Field, InputSlider};"));
        assert!(code.contains("Field::new().error("));
    }
}
