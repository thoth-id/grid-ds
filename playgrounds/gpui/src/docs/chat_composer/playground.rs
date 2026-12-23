use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{ChatComposer, IconButton, IconName, InputState};

const DEFAULT_PLACEHOLDER: &str = "Write a message";
const MAX_ROWS: [(&str, usize); 2] = [("3", 3), ("6", 6)];

#[derive(Clone, PartialEq)]
struct Values {
    disabled: bool,
    leading: bool,
    max_rows: usize,
    on_attach: bool,
    placeholder: String,
    trailing: bool,
}

impl Default for Values {
    fn default() -> Self {
        Self {
            disabled: false,
            leading: false,
            max_rows: 6,
            on_attach: false,
            placeholder: DEFAULT_PLACEHOLDER.into(),
            trailing: false,
        }
    }
}

struct Playground {
    draft: Entity<InputState>,
    placeholder: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        draft: cx.new(|cx| InputState::multi_line(window, cx)),
        placeholder: playground::text_state(DEFAULT_PLACEHOLDER, window, cx),
        values: Values::default(),
    })
    .into()
}

/// Returns the code of a composer with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = vec!["ChatComposer"];
    let mut calls = String::new();

    if values.disabled {
        calls.push_str("\n    .disabled(true)");
    }

    if values.max_rows != 6 {
        calls.push_str(&format!("\n    .max_rows({})", values.max_rows));
    }

    if values.on_attach {
        calls.push_str("\n    .on_attach(|_window, _cx| {\n        // Pick a file.\n    })");
    }

    if values.placeholder != DEFAULT_PLACEHOLDER {
        calls.push_str(&format!("\n    .placeholder({:?})", values.placeholder));
    }

    if values.leading || values.trailing {
        names.extend(["IconButton", "IconName"]);
    }

    let slot = |method: &str, button: &str| {
        if values.disabled {
            format!("\n    .{method}(\n        {button}\n            .disabled(true),\n    )")
        } else {
            format!("\n    .{method}({button})")
        }
    };

    if values.leading {
        calls.push_str(&slot(
            "leading",
            "IconButton::new(\"link\", \"Add a link\", IconName::Public)",
        ));
    }

    if values.trailing {
        calls.push_str(&slot(
            "trailing",
            "IconButton::new(\"audio\", \"Record audio\", IconName::Mic)",
        ));
    }

    names.push("InputState");

    let imports = playground::use_grid(&names);

    format!(
        r#"{imports}

let draft = cx.new(|cx| InputState::multi_line(window, cx));

ChatComposer::new("composer", &draft){calls}
    .on_send(|_text, _window, _cx| {{
        // Send the text.
    }})"#
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let mut values = self.values.clone();

        values.placeholder = self.placeholder.read(cx).value().to_string();

        let mut composer = ChatComposer::new("playground-composer", &self.draft)
            .disabled(values.disabled)
            .max_rows(values.max_rows)
            .placeholder(values.placeholder.clone())
            .on_send(|_, _, _| {});

        if values.on_attach {
            composer = composer.on_attach(|_, _| {});
        }

        if values.leading {
            composer = composer.leading(
                IconButton::new("playground-link", "Add a link", IconName::Public)
                    .disabled(values.disabled),
            );
        }

        if values.trailing {
            composer = composer.trailing(
                IconButton::new("playground-audio", "Record audio", IconName::Mic)
                    .disabled(values.disabled),
            );
        }

        let props = vec![
            playground::segmented(
                "max_rows",
                &MAX_ROWS,
                values.max_rows,
                |view: &mut Self, value| view.values.max_rows = value,
                cx,
            ),
            playground::switch(
                "disabled",
                values.disabled,
                false,
                |view: &mut Self, value| view.values.disabled = value,
                cx,
            ),
            playground::switch(
                "on_attach",
                values.on_attach,
                false,
                |view: &mut Self, value| view.values.on_attach = value,
                cx,
            ),
            playground::switch(
                "leading",
                values.leading,
                false,
                |view: &mut Self, value| view.values.leading = value,
                cx,
            ),
            playground::switch(
                "trailing",
                values.trailing,
                false,
                |view: &mut Self, value| view.values.trailing = value,
                cx,
            ),
        ];
        let content = vec![playground::text("placeholder", &self.placeholder, cx)];

        playground::frame(
            "chat-composer-playground",
            div().w_full().max_w(px(480.0)).child(composer),
            props,
            content,
            values != Values::default(),
            |view: &mut Self, window, cx| {
                view.values = Values::default();
                view.placeholder.update(cx, |state, cx| {
                    state.set_value(DEFAULT_PLACEHOLDER, window, cx)
                });
            },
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
        let code = code(&Values::default());

        assert!(code.starts_with("use grid_gpui::{ChatComposer, InputState};"));
        assert!(!code.contains(".disabled("));
        assert!(!code.contains(".max_rows("));
        assert!(!code.contains(".placeholder("));
        assert!(!code.contains(".leading("));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let code = code(&Values {
            disabled: true,
            leading: true,
            max_rows: 3,
            on_attach: true,
            placeholder: "Reply".into(),
            trailing: true,
        });

        assert!(code.starts_with(
            "use grid_gpui::{ChatComposer, IconButton, IconName, InputState};"
        ));
        assert!(code.contains(".max_rows(3)"));
        assert!(code.contains(".placeholder(\"Reply\")"));
        assert!(code.contains("IconName::Mic)\n            .disabled(true),"));
        assert!(
            code.lines()
                .all(|line| line.starts_with("use ") || line.len() <= 80)
        );
    }
}
