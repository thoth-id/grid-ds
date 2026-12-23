use crate::playground;
use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, prelude::*};
use grid_gpui::{InputState, NotificationBell};

const COUNTS: &[(&str, usize)] = &[("0", 0), ("1", 1), ("7", 7), ("128", 128)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    count: usize,
    disabled: bool,
}

const INITIAL: Values = Values {
    count: 7,
    disabled: false,
};

struct Playground {
    label: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        label: playground::text_state("", window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a bell with these values, without the ones that are the default.
fn code(values: &Values, label: &str) -> String {
    let mut calls = String::new();

    if values.count != 0 {
        calls.push_str(&format!("\n    .count({})", values.count));
    }

    if values.disabled {
        calls.push_str("\n    .disabled(true)");
    }

    if !label.is_empty() {
        calls.push_str(&format!("\n    .label({label:?})"));
    }

    let imports = playground::use_grid(&["NotificationBell"]);

    format!("{imports}\n\nNotificationBell::new(\"bell\"){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let label = self.label.read(cx).value();
        let bell = NotificationBell::new("playground-bell")
            .count(values.count)
            .disabled(values.disabled)
            .when(!label.is_empty(), |bell| bell.label(label.clone()));
        let props = vec![
            playground::segmented(
                "count",
                COUNTS,
                values.count,
                |view: &mut Self, value| view.values.count = value,
                cx,
            ),
            playground::switch(
                "disabled",
                values.disabled,
                false,
                |view: &mut Self, value| view.values.disabled = value,
                cx,
            ),
            playground::text("label", &self.label, cx),
        ];
        let is_changed = values != INITIAL || !label.is_empty();
        let source = code(&values, &label);

        playground::frame(
            "notification-bell-playground",
            bell,
            props,
            Vec::new(),
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.label
                    .update(cx, |label, cx| label.set_value("", window, cx));
            },
            source,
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
            count: 0,
            disabled: false,
        };

        let code = code(&values, "");

        assert_eq!(
            code,
            "use grid_gpui::NotificationBell;\n\nNotificationBell::new(\"bell\")"
        );
    }

    #[test]
    fn changed_values_are_written() {
        let values = Values {
            count: 128,
            disabled: true,
        };

        let code = code(&values, "Say \"hi\"");

        assert!(code.contains(".count(128)"));
        assert!(code.contains(".disabled(true)"));
        assert!(code.contains(".label(\"Say \\\"hi\\\"\")"));
    }
}
