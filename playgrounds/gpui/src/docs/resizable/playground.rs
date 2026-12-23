use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Resizable, ResizableDirection, ResizablePanel};

const DIRECTIONS: &[(&str, ResizableDirection)] = &[
    ("horizontal", ResizableDirection::Horizontal),
    ("vertical", ResizableDirection::Vertical),
];
const STEPS: &[(&str, u8)] = &[("1", 1), ("5", 5), ("20", 20)];
const MIN_SIZES: &[(&str, u8)] = &[("10", 10), ("25", 25)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    direction: ResizableDirection,
    min_size: u8,
    step: u8,
}

const INITIAL: Values = Values {
    direction: ResizableDirection::Horizontal,
    min_size: 10,
    step: 5,
};

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground { values: INITIAL }).into()
}

/// Returns the code of panels with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = vec!["Resizable"];
    let mut calls = String::new();
    let min_size = if values.min_size == INITIAL.min_size {
        String::new()
    } else {
        format!("\n                    .min_size({}.0)", values.min_size)
    };

    if values.direction != INITIAL.direction {
        names.push("ResizableDirection");
        calls.push_str("\n            .direction(ResizableDirection::Vertical)");
    }

    if values.step != INITIAL.step {
        calls.push_str(&format!("\n            .step({}.0)", values.step));
    }

    names.push("ResizablePanel");

    for (label, text) in [("files", "Files"), ("editor", "Editor")] {
        calls.push_str(&format!(
            "\n            .panel(\n                ResizablePanel::new()\n                    \
             .label({label:?}){min_size}\n                    .child({text:?}),\n            )"
        ));
    }

    let imports = playground::use_grid(&names);

    format!(
        "use gpui::{{div, prelude::*, px}};\n{imports}\n\ndiv()\n    .w_full()\n    \
         .h(px(200.0))\n    .child(\n        Resizable::new(\"panels\"){calls},\n    )"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let panel = |label: &'static str, text: &'static str| {
            ResizablePanel::new()
                .label(label)
                .min_size(values.min_size.into())
                .child(div().p(px(12.0)).child(text))
        };
        let panels = Resizable::new("playground-resizable")
            .direction(values.direction)
            .step(values.step.into())
            .panel(panel("files", "Files"))
            .panel(panel("editor", "Editor"));
        let props = vec![
            playground::select(
                "direction",
                DIRECTIONS,
                values.direction,
                |view: &mut Self, value| view.values.direction = value,
                cx,
            ),
            playground::segmented(
                "step",
                STEPS,
                values.step,
                |view: &mut Self, value| view.values.step = value,
                cx,
            ),
            playground::segmented(
                "min_size",
                MIN_SIZES,
                values.min_size,
                |view: &mut Self, value| view.values.min_size = value,
                cx,
            ),
        ];

        playground::frame(
            "resizable-playground",
            div().w_full().h(px(200.0)).child(panels),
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
    fn default_values_are_left_out_of_the_code() {
        let code = code(&INITIAL);

        assert!(code.contains("use grid_gpui::{Resizable, ResizablePanel};"));
        assert!(!code.contains(".direction("));
        assert!(!code.contains(".step("));
        assert!(!code.contains(".min_size("));
        assert!(code.starts_with("use gpui::{div, prelude::*, px};\n"));
        assert!(code.contains(".h(px(200.0))"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            direction: ResizableDirection::Vertical,
            min_size: 25,
            step: 20,
        };

        let code = code(&values);

        assert!(code.contains("use grid_gpui::{Resizable, ResizableDirection, ResizablePanel};"));
        assert!(code.contains(".direction(ResizableDirection::Vertical)"));
        assert!(code.contains(".step(20.0)"));
        assert!(code.contains(".min_size(25.0)"));
    }
}
