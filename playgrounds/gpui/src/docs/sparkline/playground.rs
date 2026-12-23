use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::Sparkline;

const ORDERS: [f64; 8] = [18.0, 22.0, 21.0, 27.0, 31.0, 29.0, 36.0, 41.0];

const HEIGHTS: &[(&str, u16)] = &[("24", 24), ("32", 32), ("48", 48)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    height: u16,
    show_last: bool,
}

const INITIAL: Values = Values {
    height: 32,
    show_last: false,
};

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground { values: INITIAL }).into()
}

/// Returns the code of a line with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut calls = format!("\n    .data({ORDERS:?})\n    .label(\"Orders\")");

    if values.height != INITIAL.height {
        calls.push_str(&format!("\n    .height({}.0)", values.height));
    }

    if values.show_last {
        calls.push_str("\n    .show_last(true)");
    }

    let imports = playground::use_grid(&["Sparkline"]);

    format!("{imports}\n\nSparkline::new(\"orders\"){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let line = Sparkline::new("playground-sparkline")
            .data(ORDERS)
            .label("Orders")
            .height(f32::from(values.height))
            .show_last(values.show_last);
        let props = vec![
            playground::segmented(
                "height",
                HEIGHTS,
                values.height,
                |view: &mut Self, value| view.values.height = value,
                cx,
            ),
            playground::switch(
                "showLast",
                values.show_last,
                false,
                |view: &mut Self, value| view.values.show_last = value,
                cx,
            ),
        ];

        playground::frame(
            "sparkline-playground",
            div().w_full().max_w(px(280.0)).child(line),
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

        assert!(code.starts_with("use grid_gpui::Sparkline;"));
        assert!(!code.contains(".height("));
        assert!(!code.contains(".show_last("));
    }

    #[test]
    fn changed_values_are_written() {
        let code = code(&Values {
            height: 48,
            show_last: true,
        });

        assert!(code.contains(".height(48.0)"));
        assert!(code.contains(".show_last(true)"));
    }
}
