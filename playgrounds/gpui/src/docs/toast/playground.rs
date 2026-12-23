use crate::playground;
use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window};
use grid_gpui::{Button, InputState, Toast, Tone};
use std::time::Duration;

const TITLE: &str = "File archived";

const TONES: &[(&str, Tone)] = &[
    ("neutral", Tone::Neutral),
    ("info", Tone::Info),
    ("success", Tone::Success),
    ("warning", Tone::Warning),
    ("danger", Tone::Danger),
];
const DURATIONS: &[(&str, Stay)] = &[
    ("not set", Stay::Default),
    ("10s", Stay::TenSeconds),
    ("persistent", Stay::Persistent),
];

#[derive(Clone, Copy, PartialEq)]
enum Stay {
    Default,
    TenSeconds,
    Persistent,
}

#[derive(Clone, Copy, PartialEq)]
struct Values {
    action: bool,
    stay: Stay,
    tone: Tone,
}

const INITIAL: Values = Values {
    action: false,
    stay: Stay::Default,
    tone: Tone::Neutral,
};

struct Playground {
    description: Entity<InputState>,
    title: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        description: playground::text_state("", window, cx),
        title: playground::text_state(TITLE, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a button that shows this toast, without the values that are the default.
fn code(values: &Values, title: &str, description: &str) -> String {
    let mut names = vec!["Button", "Toast"];
    let mut calls = Vec::new();
    let mut std = "";

    if values.action {
        calls.push(
            ".action(\"Undo\", |_, cx| {\n    Toast::show(cx, \"File restored\");\n})".to_string(),
        );
    }

    if !description.is_empty() {
        calls.push(format!(".description({description:?})"));
    }

    match values.stay {
        Stay::Default => {}
        Stay::TenSeconds => {
            std = "\nuse std::time::Duration;";
            calls.push(".duration(Duration::from_secs(10))".to_string());
        }
        Stay::Persistent => calls.push(".persistent()".to_string()),
    }

    if values.tone != Tone::Neutral {
        names.push("Tone");
        calls.push(format!(".tone(Tone::{:?})", values.tone));
    }

    let imports = playground::use_grid(&names);
    let show = if calls.is_empty() {
        format!("    Toast::show(cx, {title:?});")
    } else {
        let calls = calls.join("\n").replace('\n', "\n        ");

        format!(
            "    let toast = Toast::new({title:?})\n        {calls};\n\n    \
             Toast::show(cx, toast);"
        )
    };

    format!(
        "{imports}{std}\n\nButton::new(\"show\", \"Show toast\").on_click(|_, _, cx| {{\n{show}\n}})"
    )
}

fn toast(values: Values, title: SharedString, description: SharedString) -> Toast {
    let mut toast = Toast::new(title).tone(values.tone);

    if values.action {
        toast = toast.action("Undo", |_, cx| {
            Toast::show(cx, "File restored");
        });
    }

    if !description.is_empty() {
        toast = toast.description(description);
    }

    match values.stay {
        Stay::Default => toast,
        Stay::TenSeconds => toast.duration(Duration::from_secs(10)),
        Stay::Persistent => toast.persistent(),
    }
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let title = self.title.read(cx).value();
        let description = self.description.read(cx).value();
        let source = code(&values, &title, &description);
        let is_changed = values != INITIAL || title != TITLE || !description.is_empty();
        let preview = Button::new("playground-toast", "Show toast").on_click(move |_, _, cx| {
            Toast::show(cx, toast(values, title.clone(), description.clone()));
        });
        let props = vec![
            playground::select(
                "tone",
                TONES,
                values.tone,
                |view: &mut Self, value| view.values.tone = value,
                cx,
            ),
            playground::switch(
                "action",
                values.action,
                false,
                |view: &mut Self, value| view.values.action = value,
                cx,
            ),
            playground::select(
                "duration",
                DURATIONS,
                values.stay,
                |view: &mut Self, value| view.values.stay = value,
                cx,
            ),
        ];
        let fields = vec![
            playground::text("title", &self.title, cx),
            playground::text("description", &self.description, cx),
        ];

        playground::frame(
            "toast-playground",
            preview,
            props,
            fields,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;

                for (state, value) in [(&view.title, TITLE), (&view.description, "")] {
                    state.update(cx, |state, cx| state.set_value(value, window, cx));
                }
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
        let code = code(&INITIAL, TITLE, "");

        assert!(code.starts_with("use grid_gpui::{Button, Toast};\n\n"));
        assert!(code.contains("\n    Toast::show(cx, \"File archived\");\n"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            action: true,
            stay: Stay::TenSeconds,
            tone: Tone::Danger,
        };

        let code = code(&values, "Say \"hi\"", "Now.");

        assert!(code.contains("Toast, Tone};\nuse std::time::Duration;"));
        assert!(code.contains("Toast::new(\"Say \\\"hi\\\"\")\n        .action(\"Undo\""));
        assert!(code.contains(".description(\"Now.\")"));
        assert!(code.contains(".duration(Duration::from_secs(10))"));
        assert!(code.contains(".tone(Tone::Danger);"));
    }
}
