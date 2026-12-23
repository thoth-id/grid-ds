use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{InputColor, Size};

const SIZES: &[(&str, Size)] = &[("sm", Size::Sm), ("md", Size::Md), ("lg", Size::Lg)];
const PRESETS: [&str; 4] = ["#c62828", "#9a4a00", "#157030", "#1f5fbf"];
const ERROR: &str = "Too close to the background.";
const FIRST: &str = "#1f5fbf";

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    error: bool,
    locked: bool,
    presets: bool,
    size: Size,
}

const INITIAL: Values = Values {
    disabled: false,
    error: false,
    locked: false,
    presets: false,
    size: Size::Md,
};

struct Playground {
    colour: SharedString,
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        colour: FIRST.into(),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a field with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut calls = String::from("\n    .label(\"Label colour\")");
    let mut names = vec!["InputColor"];

    calls.push_str(&format!("\n    .value({FIRST:?})"));

    if values.size != Size::Md {
        names.push("Size");
        calls.push_str(&format!("\n    .size(Size::{:?})", values.size));
    }

    if values.presets {
        let presets = PRESETS.map(|hex| format!("{hex:?}")).join(", ");

        calls.push_str(&format!("\n    .presets([{presets}])"));
    }

    if values.error {
        calls.push_str(&format!("\n    .error({ERROR:?})"));
    }

    if values.locked {
        calls.push_str("\n    .locked(true)");
    }

    if values.disabled {
        calls.push_str("\n    .disabled(true)");
    }

    calls.push_str(
        "\n    .on_value_change(|colour, _, _| {\n        // Keep `colour` as the current one.\n    })",
    );

    format!(
        "{}\n\nInputColor::new(\"label-colour\"){calls}",
        playground::use_grid(&names)
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let view = cx.entity();
        let field = InputColor::new("playground-colour")
            .label("Label colour")
            .value(self.colour.clone())
            .size(values.size)
            .locked(values.locked)
            .disabled(values.disabled)
            .on_value_change(move |colour, _, cx| {
                view.update(cx, |view, cx| {
                    view.colour = colour.clone();
                    cx.notify();
                })
            })
            .when(values.presets, |field| field.presets(PRESETS))
            .when(values.error, |field| field.error(ERROR));
        let props = vec![
            playground::segmented(
                "size",
                SIZES,
                values.size,
                |view: &mut Self, value| view.values.size = value,
                cx,
            ),
            playground::switch(
                "presets",
                values.presets,
                false,
                |view: &mut Self, value| view.values.presets = value,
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
            "input-color-playground",
            div().w_full().max_w(px(300.0)).child(field),
            props,
            Vec::new(),
            values != INITIAL || self.colour != FIRST,
            |view: &mut Self, _, _| {
                view.values = INITIAL;
                view.colour = FIRST.into();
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

        assert!(code.starts_with("use grid_gpui::InputColor;"));
        assert!(!code.contains(".size("));
        assert!(!code.contains(".presets("));
        assert!(!code.contains(".locked("));
        assert!(!code.contains(".disabled("));
        assert!(!code.contains(".error("));
    }

    #[test]
    fn a_size_is_imported() {
        let code = code(&Values {
            size: Size::Sm,
            ..INITIAL
        });

        assert!(code.starts_with("use grid_gpui::{InputColor, Size};"));
        assert!(code.contains(".size(Size::Sm)"));
    }
}
