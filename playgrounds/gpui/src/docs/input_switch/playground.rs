use crate::playground;
use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window};
use grid_gpui::{InputState, InputSwitch};

const LABEL: &str = "Email notifications";

#[derive(Clone, Copy, PartialEq)]
struct Values {
    checked: bool,
    disabled: bool,
    locked: bool,
}

const INITIAL: Values = Values {
    checked: true,
    disabled: false,
    locked: false,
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

/// Returns the code of a switch with these values, without the ones that are the default.
fn code(values: &Values, label: &str) -> String {
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    if !label.is_empty() {
        call(format!(".label({label:?})"));
    }

    if values.checked {
        call(".checked(true)".to_string());
    }

    if values.locked {
        call(".locked(true)".to_string());
    }

    if values.disabled {
        call(".disabled(true)".to_string());
    }

    let imports = playground::use_grid(&["InputSwitch"]);

    format!("{imports}\n\nInputSwitch::new(\"setting\"){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let label: SharedString = self.label.read(cx).value();
        let view = cx.entity();
        let mut switch = InputSwitch::new("playground-switch")
            .checked(values.checked)
            .locked(values.locked)
            .disabled(values.disabled)
            .on_checked_change(move |checked, _, cx| {
                view.update(cx, |view, cx| {
                    view.values.checked = checked;
                    cx.notify();
                })
            });

        if !label.is_empty() {
            switch = switch.label(label.clone());
        }

        let props = vec![
            playground::switch(
                "checked",
                values.checked,
                false,
                |view: &mut Self, value| view.values.checked = value,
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
        let is_changed = values != INITIAL || label != LABEL;

        playground::frame(
            "input-switch-playground",
            switch,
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
    fn default_values_are_left_out_of_the_code() {
        let values = Values {
            checked: false,
            ..INITIAL
        };

        let code = code(&values, "");

        assert_eq!(code, "use grid_gpui::InputSwitch;\n\nInputSwitch::new(\"setting\")");
    }

    #[test]
    fn changed_values_are_written_and_escaped() {
        let values = Values {
            checked: true,
            disabled: true,
            locked: true,
        };

        let code = code(&values, "Say \"hi\"");

        assert!(code.contains(".label(\"Say \\\"hi\\\"\")"));
        assert!(code.contains(".checked(true)"));
        assert!(code.contains(".locked(true)"));
        assert!(code.contains(".disabled(true)"));
    }
}
