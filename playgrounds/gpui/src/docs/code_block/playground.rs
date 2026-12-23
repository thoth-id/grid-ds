use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::CodeBlock;

const CODE: &str = r#"async function createOrder(customer, items) {
  const response = await fetch('/v1/orders', {
    method: 'POST',
    body: JSON.stringify({ customer, items })
  })

  return response.json()
}"#;

const HEIGHTS: &[(&str, Option<u16>)] = &[("not set", None), ("96", Some(96))];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    copy: bool,
    line_numbers: bool,
    max_height: Option<u16>,
    title: bool,
    wrap: bool,
}

const INITIAL: Values = Values {
    copy: true,
    line_numbers: false,
    max_height: None,
    title: true,
    wrap: false,
};

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground { values: INITIAL }).into()
}

/// Returns the code of a block with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut calls = String::new();

    if !values.copy {
        calls.push_str("\n    .copy(false)");
    }

    if values.line_numbers {
        calls.push_str("\n    .line_numbers(true)");
    }

    if let Some(height) = values.max_height {
        calls.push_str(&format!("\n    .max_height(px({height}.0))"));
    }

    if values.title {
        calls.push_str("\n    .title(\"orders.js\")");
    }

    if values.wrap {
        calls.push_str("\n    .wrap(true)");
    }

    let mut imports = String::new();

    if values.max_height.is_some() {
        imports.push_str("use gpui::px;\n");
    }

    imports.push_str(&playground::use_grid(&["CodeBlock"]));

    format!(
        "{imports}\n\nconst CODE: &str = r#\"{CODE}\"#;\n\nCodeBlock::new(\"orders\", CODE){calls}"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let mut block = CodeBlock::new("playground-code", CODE)
            .copy(values.copy)
            .line_numbers(values.line_numbers)
            .wrap(values.wrap);

        if let Some(height) = values.max_height {
            block = block.max_height(px(f32::from(height)));
        }

        if values.title {
            block = block.title("orders.js");
        }

        let props = vec![
            playground::switch(
                "title",
                values.title,
                false,
                |view: &mut Self, value| view.values.title = value,
                cx,
            ),
            playground::switch(
                "copy",
                values.copy,
                false,
                |view: &mut Self, value| view.values.copy = value,
                cx,
            ),
            playground::switch(
                "lineNumbers",
                values.line_numbers,
                false,
                |view: &mut Self, value| view.values.line_numbers = value,
                cx,
            ),
            playground::switch(
                "wrap",
                values.wrap,
                false,
                |view: &mut Self, value| view.values.wrap = value,
                cx,
            ),
            playground::segmented(
                "maxHeight",
                HEIGHTS,
                values.max_height,
                |view: &mut Self, value| view.values.max_height = value,
                cx,
            ),
        ];

        playground::frame(
            "code-block-playground",
            div().w_full().max_w(px(480.0)).child(block),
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
        let code = code(&Values {
            title: false,
            ..INITIAL
        });

        assert!(code.starts_with("use grid_gpui::CodeBlock;"));
        assert!(code.ends_with("CodeBlock::new(\"orders\", CODE)"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(&Values {
            copy: false,
            line_numbers: true,
            max_height: Some(96),
            title: true,
            wrap: true,
        });

        assert!(code.starts_with("use gpui::px;\nuse grid_gpui::CodeBlock;"));

        for part in [
            ".copy(false)",
            ".line_numbers(true)",
            ".max_height(px(96.0))",
            ".title(\"orders.js\")",
            ".wrap(true)",
        ] {
            assert!(code.contains(part), "{part}");
        }
    }
}
