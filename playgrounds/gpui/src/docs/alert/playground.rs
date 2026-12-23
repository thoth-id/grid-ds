use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*,
};
use grid_gpui::{Alert, AlertContent, AlertTitle, Button, InputState, Size, Tone};

const TITLE: &str = "Your card expires soon";
const CONTENT: &str = "Update it before 31 December.";

const TONES: &[(&str, Tone)] = &[
    ("neutral", Tone::Neutral),
    ("info", Tone::Info),
    ("success", Tone::Success),
    ("warning", Tone::Warning),
    ("danger", Tone::Danger),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    actions: bool,
    title: bool,
    tone: Tone,
}

const INITIAL: Values = Values {
    actions: true,
    title: true,
    tone: Tone::Warning,
};

struct Playground {
    content: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        content: playground::text_state(CONTENT, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of an alert with these values, without the ones that are the default.
fn code(values: &Values, content: &str) -> String {
    let mut names = vec!["Alert", "AlertContent"];
    let mut calls = String::new();

    if values.title {
        names.push("AlertTitle");
    }

    if values.actions {
        names.extend(["Button", "Size"]);
    }

    if values.tone != Tone::default() {
        names.push("Tone");
        calls.push_str(&format!("\n    .tone(Tone::{:?})", values.tone));
    }

    if values.title {
        calls.push_str(&format!("\n    .child(AlertTitle::new({TITLE:?}))"));
    }

    calls.push_str(&format!("\n    .child(AlertContent::new({content:?}))"));

    if values.actions {
        calls.push_str(
            "\n    .actions(Button::new(\"update-card\", \"Update card\").size(Size::Sm))",
        );
    }

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nAlert::new(){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let content: SharedString = self.content.read(cx).value();
        let alert = Alert::new()
            .tone(values.tone)
            .when(values.title, |alert| alert.child(AlertTitle::new(TITLE)))
            .child(AlertContent::new(content.clone()));
        let alert = if values.actions {
            alert.actions(Button::new("playground-update", "Update card").size(Size::Sm))
        } else {
            alert
        };
        let props = vec![
            playground::select(
                "tone",
                TONES,
                values.tone,
                |view: &mut Self, value| view.values.tone = value,
                cx,
            ),
            playground::switch(
                "title",
                values.title,
                false,
                |view: &mut Self, value| view.values.title = value,
                cx,
            ),
            playground::switch(
                "actions",
                values.actions,
                false,
                |view: &mut Self, value| view.values.actions = value,
                cx,
            ),
        ];
        let text = vec![playground::text("content", &self.content, cx)];
        let is_changed = values != INITIAL || content != CONTENT;

        playground::frame(
            "alert-playground",
            div().w_full().child(alert),
            props,
            text,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.content
                    .update(cx, |content, cx| content.set_value(CONTENT, window, cx));
            },
            code(&values, &content),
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
            actions: false,
            title: false,
            tone: Tone::Neutral,
        };

        let code = code(&values, "Say \"hi\"");

        assert_eq!(
            code,
            "use grid_gpui::{Alert, AlertContent};\n\nAlert::new()\n    .child(AlertContent::new(\"Say \\\"hi\\\"\"))"
        );
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(&INITIAL, CONTENT);

        assert!(code.starts_with(
            "use grid_gpui::{Alert, AlertContent, AlertTitle, Button, Size, Tone};"
        ));
        assert!(code.contains(".tone(Tone::Warning)"));
        assert!(code.contains(".actions("));
    }
}
