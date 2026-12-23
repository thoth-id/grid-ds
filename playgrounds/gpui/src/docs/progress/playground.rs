use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Progress, Tone, tokens};

const LABEL: &str = "Uploading photos";

const VALUES: &[(&str, Option<u8>)] = &[
    ("not set", None),
    ("0", Some(0)),
    ("25", Some(25)),
    ("64", Some(64)),
    ("100", Some(100)),
];
const TONES: &[(&str, Tone)] = &[
    ("not set", Tone::Neutral),
    ("success", Tone::Success),
    ("warning", Tone::Warning),
    ("danger", Tone::Danger),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    number: bool,
    tone: Tone,
    value: Option<u8>,
}

const INITIAL: Values = Values {
    number: true,
    tone: Tone::Neutral,
    value: Some(64),
};

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground { values: INITIAL }).into()
}

/// Returns the code of a bar with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = vec!["Progress"];
    let mut calls = String::new();

    if values.tone != Tone::default() {
        names.push("Tone");
        calls.push_str(&format!("\n    .tone(Tone::{:?})", values.tone));
    }

    if let Some(value) = values.value {
        calls.push_str(&format!("\n    .value({value}.0)"));
    }

    let imports = playground::use_grid(&names);
    let number = match values.value {
        Some(value) if values.number => {
            format!("// Write \"{LABEL}, {value}%\" above the bar.\n")
        }
        _ => String::new(),
    };

    format!("{imports}\n\n{number}Progress::new(\"upload\")\n    .label({LABEL:?}){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let bar = Progress::new("playground-progress")
            .label(LABEL)
            .tone(values.tone);
        let bar = match values.value {
            Some(value) => bar.value(f32::from(value)),
            None => bar,
        };
        let preview = div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_2)
            .w_full()
            .max_w(px(360.0))
            .children(
                values
                    .value
                    .filter(|_| values.number)
                    .map(|value| format!("{LABEL}, {value}%")),
            )
            .child(bar);
        let props = vec![
            playground::select(
                "value",
                VALUES,
                values.value,
                |view: &mut Self, value| view.values.value = value,
                cx,
            ),
            playground::select(
                "tone",
                TONES,
                values.tone,
                |view: &mut Self, value| view.values.tone = value,
                cx,
            ),
            playground::switch(
                "number",
                values.number,
                values.value.is_none(),
                |view: &mut Self, value| view.values.number = value,
                cx,
            ),
        ];

        playground::frame(
            "progress-playground",
            preview,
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
            number: true,
            tone: Tone::Neutral,
            value: None,
        });

        assert_eq!(
            code,
            "use grid_gpui::Progress;\n\nProgress::new(\"upload\")\n    .label(\"Uploading photos\")"
        );
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(&Values {
            tone: Tone::Danger,
            ..INITIAL
        });

        assert!(code.starts_with("use grid_gpui::{Progress, Tone};"));
        assert!(code.contains(".tone(Tone::Danger)"));
        assert!(code.contains(".value(64.0)"));
        assert!(code.contains("64%"));
    }
}
