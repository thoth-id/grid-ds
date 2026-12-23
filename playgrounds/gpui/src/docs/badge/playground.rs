use crate::playground;
use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window};
use grid_gpui::{Badge, InputState, Tone};

const LABEL: &str = "Paid";

const TONES: &[(&str, Tone)] = &[
    ("neutral", Tone::Neutral),
    ("info", Tone::Info),
    ("success", Tone::Success),
    ("warning", Tone::Warning),
    ("danger", Tone::Danger),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    dot: bool,
    tone: Tone,
}

const INITIAL: Values = Values {
    dot: true,
    tone: Tone::Success,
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

/// Returns the code of a badge with these values, without the ones that are the default.
fn code(values: &Values, label: &str) -> String {
    let mut names = vec!["Badge"];
    let mut calls = String::new();

    if values.dot {
        calls.push_str("\n    .dot(true)");
    }

    if values.tone != Tone::default() {
        names.push("Tone");
        calls.push_str(&format!("\n    .tone(Tone::{:?})", values.tone));
    }

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nBadge::new({label:?}){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let label: SharedString = self.label.read(cx).value();
        let badge = Badge::new(label.clone())
            .dot(values.dot)
            .tone(values.tone);
        let props = vec![
            playground::select(
                "tone",
                TONES,
                values.tone,
                |view: &mut Self, value| view.values.tone = value,
                cx,
            ),
            playground::switch(
                "dot",
                values.dot,
                false,
                |view: &mut Self, value| view.values.dot = value,
                cx,
            ),
        ];
        let content = vec![playground::text("label", &self.label, cx)];
        let is_changed = values != INITIAL || label != LABEL;

        playground::frame(
            "badge-playground",
            badge,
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
            dot: false,
            tone: Tone::Neutral,
        };

        let code = code(&values, "Draft");

        assert_eq!(code, "use grid_gpui::Badge;\n\nBadge::new(\"Draft\")");
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(&INITIAL, "\"Paid\"");

        assert!(code.starts_with("use grid_gpui::{Badge, Tone};"));
        assert!(code.contains("Badge::new(\"\\\"Paid\\\"\")"));
        assert!(code.contains(".dot(true)"));
        assert!(code.contains(".tone(Tone::Success)"));
    }
}
