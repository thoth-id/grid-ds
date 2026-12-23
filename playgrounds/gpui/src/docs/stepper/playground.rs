use crate::playground;
use gpui::{
    AnyView, App, AppContext, Axis, Context, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{Stepper, StepperStep};

const STEPS: [(&str, &str); 3] = [
    ("Account", "Name and email"),
    ("Plan", "Pick a tier"),
    ("Payment", "Card or Pix"),
];

const ORIENTATIONS: &[(&str, Axis)] = &[
    ("horizontal", Axis::Horizontal),
    ("vertical", Axis::Vertical),
];

const CURRENT: &[(&str, usize)] = &[("0", 0), ("1", 1), ("2", 2), ("3", 3)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    clickable: bool,
    current: usize,
    descriptions: bool,
    error: bool,
    orientation: Axis,
}

const INITIAL: Values = Values {
    clickable: false,
    current: 1,
    descriptions: true,
    error: false,
    orientation: Axis::Horizontal,
};

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground { values: INITIAL }).into()
}

/// Returns the code of a stepper with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let steps: String = STEPS
        .iter()
        .enumerate()
        .map(|(index, (label, description))| {
            let mut calls = format!("StepperStep::new({label:?})");

            if values.descriptions {
                calls.push_str(&format!(".description({description:?})"));
            }

            if values.error && index == 1 {
                calls.push_str(".error(true)");
            }

            format!("\n        {calls},")
        })
        .collect();
    let mut calls = String::from("\n    .label(\"Checkout\")");
    let mut names = Vec::new();
    let mut imports = String::new();

    if values.orientation == Axis::Vertical {
        imports.push_str("use gpui::Axis;\n");
        calls.push_str("\n    .orientation(Axis::Vertical)");
    }

    names.extend(["Stepper", "StepperStep"]);
    imports.push_str(&playground::use_grid(&names));

    if values.current > 0 {
        calls.push_str(&format!("\n    .current({})", values.current));
    }

    calls.push_str(&format!("\n    .steps([{steps}\n    ])"));

    if values.clickable {
        calls.push_str("\n    .on_step_click(|step, _, cx| {\n        // Keep `step` as the current one.\n    })");
    }

    format!("{imports}\n\nStepper::new(\"checkout\"){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let view = cx.entity();
        let stepper = Stepper::new("playground-stepper")
            .label("Checkout")
            .orientation(values.orientation)
            .current(values.current)
            .steps(STEPS.iter().enumerate().map(|(index, (label, description))| {
                let step = StepperStep::new(*label).error(values.error && index == 1);

                if values.descriptions {
                    step.description(*description)
                } else {
                    step
                }
            }))
            .when(values.clickable, |stepper| {
                stepper.on_step_click(move |step, _, cx| {
                    view.update(cx, |view, cx| {
                        view.values.current = step;
                        cx.notify();
                    })
                })
            });
        let props = vec![
            playground::segmented(
                "orientation",
                ORIENTATIONS,
                values.orientation,
                |view: &mut Self, value| view.values.orientation = value,
                cx,
            ),
            playground::segmented(
                "current",
                CURRENT,
                values.current,
                |view: &mut Self, value| view.values.current = value,
                cx,
            ),
            playground::switch(
                "descriptions",
                values.descriptions,
                false,
                |view: &mut Self, value| view.values.descriptions = value,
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
                "clickable",
                values.clickable,
                false,
                |view: &mut Self, value| view.values.clickable = value,
                cx,
            ),
        ];
        let width = if values.orientation == Axis::Vertical {
            280.0
        } else {
            560.0
        };

        playground::frame(
            "stepper-playground",
            div().w_full().max_w(px(width)).child(stepper),
            props,
            Vec::new(),
            values != INITIAL,
            |view: &mut Self, _, _| view.values = INITIAL,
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
        let code = code(&Values {
            current: 0,
            descriptions: false,
            ..INITIAL
        });

        assert!(code.starts_with("use grid_gpui::{Stepper, StepperStep};"));
        assert!(!code.contains(".current("));
        assert!(!code.contains(".orientation("));
        assert!(!code.contains(".description("));
        assert!(!code.contains(".on_step_click("));
    }

    #[test]
    fn a_vertical_stepper_imports_the_axis() {
        let code = code(&Values {
            orientation: Axis::Vertical,
            error: true,
            ..INITIAL
        });

        assert!(code.starts_with("use gpui::Axis;\n"));
        assert_eq!(code.matches(".error(true)").count(), 1);
    }
}
