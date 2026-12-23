use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Role, SharedString, Window,
    div, prelude::*,
};
use grid_gpui::{InputState, Size, Spinner, tokens};

const LABEL: &str = "Loading invoices";

const SIZES: &[(&str, Size)] = &[("sm", Size::Sm), ("md", Size::Md), ("lg", Size::Lg)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    size: Size,
    visible_text: bool,
}

const INITIAL: Values = Values {
    size: Size::Md,
    visible_text: false,
};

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

/// Returns the code of a spinner with these values, without the ones that are the default.
fn code(values: &Values, label: &str) -> String {
    if values.visible_text {
        return code_with_text(values);
    }

    let mut names = vec!["Spinner"];
    let mut calls = String::new();

    if !label.is_empty() {
        calls.push_str(&format!("\n    .label({label:?})"));
    }

    if values.size != Size::default() {
        names.insert(0, "Size");
        calls.push_str(&format!("\n    .size(Size::{:?})", values.size));
    }

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nSpinner::new(\"invoices\"){calls}")
}

fn code_with_text(values: &Values) -> String {
    let mut names = vec!["Spinner", "tokens"];
    let mut size = String::new();

    if values.size != Size::default() {
        names.insert(0, "Size");
        size = format!(".size(Size::{:?})", values.size);
    }

    let imports = playground::use_grid(&names);

    format!(
        r#"use gpui::{{Role, div, prelude::*}};
{imports}

div()
    .flex()
    .items_center()
    .gap(tokens::SPACE_2)
    .child(Spinner::new("invoices"){size}.decorative())
    .child(
        div()
            .id("status")
            .role(Role::Status)
            .aria_label("{LABEL}")
            .child("{LABEL}"),
    )"#
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let label: SharedString = self.label.read(cx).value();
        let spinner = Spinner::new("playground-spinner").size(values.size);
        let spinner = if values.visible_text {
            spinner.decorative()
        } else if label.is_empty() {
            spinner
        } else {
            spinner.label(label.clone())
        };
        let preview = div()
            .flex()
            .items_center()
            .gap(tokens::SPACE_2)
            .child(spinner)
            .when(values.visible_text, |row| {
                row.child(
                    div()
                        .id("playground-status")
                        .role(Role::Status)
                        .aria_label(LABEL)
                        .child(LABEL),
                )
            });
        let props = vec![
            playground::segmented(
                "size",
                SIZES,
                values.size,
                |view: &mut Self, value| view.values.size = value,
                cx,
            ),
            playground::switch(
                "visibleText",
                values.visible_text,
                false,
                |view: &mut Self, value| view.values.visible_text = value,
                cx,
            ),
        ];
        let text = if values.visible_text {
            Vec::new()
        } else {
            vec![playground::text("label", &self.label, cx)]
        };
        let is_changed = values != INITIAL || label != LABEL;

        playground::frame(
            "spinner-playground",
            preview,
            props,
            text,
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
    fn default_values_are_left_out_of_the_code() {
        assert_eq!(
            code(&INITIAL, ""),
            "use grid_gpui::Spinner;\n\nSpinner::new(\"invoices\")"
        );
    }

    #[test]
    fn visible_text_makes_it_decorative() {
        let values = Values {
            size: Size::Sm,
            visible_text: true,
        };

        let code = code(&values, LABEL);

        assert!(code.contains("use grid_gpui::{Size, Spinner, tokens};"));
        assert!(code.contains(".role(Role::Status)"));
        assert!(code.contains(".decorative()"));
        assert!(!code.contains(".label("));
    }
}
