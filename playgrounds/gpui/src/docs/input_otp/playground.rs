use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*,
};
use grid_gpui::{InputOtp, InputState, OtpPattern, Size};

const LABEL: &str = "Verification code";

const LENGTHS: &[(&str, usize)] = &[("4", 4), ("6", 6), ("8", 8)];
const GROUPS: &[(&str, usize)] = &[("none", 0), ("2", 2), ("3", 3), ("4", 4)];
const PATTERNS: &[(&str, OtpPattern)] = &[
    ("numeric", OtpPattern::Numeric),
    ("alphanumeric", OtpPattern::Alphanumeric),
];
const SIZES: &[(&str, Size)] = &[("sm", Size::Sm), ("md", Size::Md), ("lg", Size::Lg)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    group_size: usize,
    length: usize,
    locked: bool,
    pattern: OtpPattern,
    size: Size,
}

const INITIAL: Values = Values {
    disabled: false,
    group_size: 0,
    length: 6,
    locked: false,
    pattern: OtpPattern::Numeric,
    size: Size::Md,
};

struct Playground {
    label: Entity<InputState>,
    /// One per length and pattern, so a code never holds characters its cells cannot show.
    states: Vec<Entity<InputState>>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        label: playground::text_state(LABEL, window, cx),
        states: (0..LENGTHS.len() * PATTERNS.len())
            .map(|_| playground::text_state("", window, cx))
            .collect(),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a code field with these values, without the ones that are the default.
fn code(values: &Values, label: &str) -> String {
    let mut names = vec!["InputOtp"];
    let mut calls = String::new();
    let mut call = |text: String| calls.push_str(&format!("\n    {text}"));

    if !label.is_empty() {
        call(format!(".label({label:?})"));
    }

    if values.length != INITIAL.length {
        call(format!(".length({})", values.length));
    }

    if values.group_size > 0 {
        call(format!(".group_size({})", values.group_size));
    }

    if values.pattern != OtpPattern::default() {
        names.push("OtpPattern");
        call(format!(".pattern(OtpPattern::{:?})", values.pattern));
    }

    if values.size != Size::default() {
        names.push("Size");
        call(format!(".size(Size::{:?})", values.size));
    }

    if values.locked {
        call(".locked(true)".to_string());
    }

    if values.disabled {
        call(".disabled(true)".to_string());
    }

    let imports = playground::use_grid(&names);

    format!(
        "{imports}\n\n// `code` is an Entity<InputState> of your view.\nInputOtp::new(\"code\", &code){calls}"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let label = self.label.read(cx).value().to_string();
        let length = LENGTHS
            .iter()
            .position(|(_, length)| *length == values.length)
            .expect("the length is one of the choices");
        let index = length * PATTERNS.len() + values.pattern as usize;
        let mut field = InputOtp::new(("playground-otp", index), &self.states[index])
            .length(values.length)
            .pattern(values.pattern)
            .size(values.size)
            .locked(values.locked)
            .disabled(values.disabled);

        if values.group_size > 0 {
            field = field.group_size(values.group_size);
        }

        if !label.is_empty() {
            field = field.label(label.clone());
        }

        let props = vec![
            playground::segmented(
                "length",
                LENGTHS,
                values.length,
                |view: &mut Self, value| view.values.length = value,
                cx,
            ),
            playground::segmented(
                "group_size",
                GROUPS,
                values.group_size,
                |view: &mut Self, value| view.values.group_size = value,
                cx,
            ),
            playground::select(
                "pattern",
                PATTERNS,
                values.pattern,
                |view: &mut Self, value| view.values.pattern = value,
                cx,
            ),
            playground::segmented(
                "size",
                SIZES,
                values.size,
                |view: &mut Self, value| view.values.size = value,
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
        let is_changed = values != INITIAL
            || label != LABEL
            || self
                .states
                .iter()
                .any(|state| !state.read(cx).value().is_empty());

        playground::frame(
            "input-otp-playground",
            div().flex().child(field),
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;

                view.label
                    .update(cx, |state, cx| state.set_value(LABEL, window, cx));

                for state in &view.states {
                    state.update(cx, |state, cx| state.set_value("", window, cx));
                }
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
        let code = code(&INITIAL, LABEL);

        assert!(code.starts_with("use grid_gpui::InputOtp;"));
        assert!(code.ends_with(".label(\"Verification code\")"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            group_size: 4,
            length: 8,
            pattern: OtpPattern::Alphanumeric,
            ..INITIAL
        };

        let code = code(&values, "");

        assert!(code.starts_with("use grid_gpui::{InputOtp, OtpPattern};"));
        assert!(code.contains(".length(8)"));
        assert!(code.contains(".group_size(4)"));
        assert!(code.contains(".pattern(OtpPattern::Alphanumeric)"));
    }
}
