use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{ChatEntry, ChatThread, ChatThreadEmpty, ChatThreadFooter};

// Seconds since the Unix epoch, in UTC.
const MARCH_12: i64 = 1_773_306_720;
// A later day, so the separators show dates and not Today.
const DECEMBER_1: i64 = 1_796_083_200;

const HEIGHTS: [(&str, f32); 2] = [("240", 240.0), ("360", 360.0)];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    empty: bool,
    footer: bool,
    height: f32,
    max_width: bool,
}

impl Default for Values {
    fn default() -> Self {
        Self {
            empty: false,
            footer: false,
            height: 240.0,
            max_width: false,
        }
    }
}

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground {
        values: Values::default(),
    })
    .into()
}

/// Returns the code of a thread with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = vec!["ChatThread"];
    let mut calls = String::new();

    if values.height != 360.0 {
        calls.push_str(&format!("\n    .height(px({:?}))", values.height));
    }

    if values.max_width {
        calls.push_str("\n    .max_width(px(360.0))");
    }

    let messages = if values.empty {
        String::new()
    } else {
        names.insert(0, "ChatEntry");
        calls.push_str("\n    .messages(messages)");

        String::from(concat!(
            "let messages = vec![\n",
            "    ChatEntry::new(\"1\", 1_773_306_720)\n",
            "        .author(\"Camila Rocha\")\n",
            "        .text(\"Is Thursday still good?\"),\n",
            "    ChatEntry::new(\"2\", 1_773_306_780)\n",
            "        .own(true)\n",
            "        .text(\"Yes, 10 works.\"),\n",
            "];\n\n",
        ))
    };

    if values.empty {
        names.push("ChatThreadEmpty");
        calls.push_str("\n    .child(ChatThreadEmpty::new().child(\"No messages yet.\"))");
    }

    if values.footer {
        names.push("ChatThreadFooter");
        calls.push_str(concat!(
            "\n    .child(ChatThreadFooter::new(|_, _| {",
            "\n        div().child(\"Camila is typing\").into_any_element()",
            "\n    }))",
        ));
    }

    let mut gpui_names = Vec::new();

    if values.footer {
        gpui_names.extend(["div", "prelude::*"]);
    }

    if values.height != 360.0 || values.max_width {
        gpui_names.push("px");
    }

    let gpui_import = match gpui_names[..] {
        [] => String::new(),
        [name] => format!("use gpui::{name};\n"),
        _ => format!("use gpui::{{{}}};\n", gpui_names.join(", ")),
    };
    let imports = playground::use_grid(&names);

    format!(
        r#"{gpui_import}{imports}

{messages}ChatThread::new("chat"){calls}"#
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let messages = if values.empty {
            Vec::new()
        } else {
            vec![
                ChatEntry::new("1", MARCH_12)
                    .author("Camila Rocha")
                    .text("Is Thursday still good?"),
                ChatEntry::new("2", MARCH_12 + 60)
                    .own(true)
                    .text("Yes, 10 works."),
            ]
        };
        let mut thread = ChatThread::new("playground-chat")
            .height(px(values.height))
            .messages(messages)
            .now(DECEMBER_1);

        if values.max_width {
            thread = thread.max_width(px(360.0));
        }

        if values.empty {
            thread = thread.child(ChatThreadEmpty::new().child("No messages yet."));
        }

        if values.footer {
            thread = thread.child(ChatThreadFooter::new(|_, _| {
                div().child("Camila is typing").into_any_element()
            }));
        }

        let props = vec![
            playground::segmented(
                "height",
                &HEIGHTS,
                values.height,
                |view: &mut Self, value| view.values.height = value,
                cx,
            ),
            playground::switch(
                "max_width",
                values.max_width,
                false,
                |view: &mut Self, value| view.values.max_width = value,
                cx,
            ),
        ];
        let content = vec![
            playground::switch(
                "footer",
                values.footer,
                false,
                |view: &mut Self, value| view.values.footer = value,
                cx,
            ),
            playground::switch(
                "empty",
                values.empty,
                false,
                |view: &mut Self, value| view.values.empty = value,
                cx,
            ),
        ];

        playground::frame(
            "chat-thread-playground",
            div().w_full().child(thread),
            props,
            content,
            values != Values::default(),
            |view: &mut Self, _, _| view.values = Values::default(),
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

        assert!(code.starts_with("use gpui::px;\nuse grid_gpui::{ChatEntry, ChatThread};"));
        assert!(!code.contains(".max_width("));
        assert!(!code.contains("ChatThreadFooter"));
    }

    #[test]
    fn an_empty_thread_has_no_messages() {
        let code = code(&Values {
            empty: true,
            footer: true,
            height: 360.0,
            max_width: false,
        });

        assert!(code.starts_with("use gpui::{div, prelude::*};\n"));
        assert!(code.contains("ChatThreadEmpty, ChatThreadFooter}"));
        assert!(!code.contains(".messages("));
        assert!(!code.contains(".height("));
    }
}
