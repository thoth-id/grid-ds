use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{
    ButtonVariant, ChatAttachment, ChatMessage, ChatStatus, IconButton, IconName, InputState, Size,
};

const DEFAULT_TEXT: &str = "Is Thursday still good?";

const STATUSES: [(&str, ChatStatus); 3] = [
    ("sent", ChatStatus::Sent),
    ("delivered", ChatStatus::Delivered),
    ("read", ChatStatus::Read),
];

#[derive(Clone, PartialEq)]
struct Values {
    actions: bool,
    attachment: bool,
    grouped: bool,
    own: bool,
    status: ChatStatus,
    text: String,
}

impl Default for Values {
    fn default() -> Self {
        Self {
            actions: false,
            attachment: false,
            grouped: false,
            own: false,
            status: ChatStatus::Read,
            text: DEFAULT_TEXT.into(),
        }
    }
}

struct Playground {
    text: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        text: playground::text_state(DEFAULT_TEXT, window, cx),
        values: Values::default(),
    })
    .into()
}

/// Returns the code of a message with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut names = vec!["ChatMessage"];
    let mut calls = String::new();

    if values.attachment {
        names.insert(0, "ChatAttachment");
        calls.push_str(
            "\n    .attachments([ChatAttachment::new(\"budget.pdf\").size(\"184 KB\")])",
        );
    }

    if !values.own {
        calls.push_str("\n    .author(\"Camila Rocha\")");
    }

    if values.grouped {
        calls.push_str("\n    .grouped(true)");
    }

    if values.own {
        names.push("ChatStatus");
        calls.push_str(&format!(
            "\n    .own(true)\n    .status(ChatStatus::{:?})",
            values.status
        ));
    }

    calls.push_str(&format!(
        "\n    .time(\"9:12 AM\")\n    .child({:?})",
        values.text
    ));

    if values.actions {
        names.extend(["IconButton", "IconName", "Size"]);
        names.insert(0, "ButtonVariant");
        calls.push_str(concat!(
            "\n    .actions([IconButton::new(\"copy\", \"Copy message\", IconName::ContentCopy)",
            "\n        .variant(ButtonVariant::Ghost)",
            "\n        .size(Size::Sm)])",
        ));
    }

    let imports = playground::use_grid(&names);

    format!(
        r#"{imports}

ChatMessage::new("message"){calls}"#
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let mut values = self.values.clone();

        values.text = self.text.read(cx).value().to_string();

        let mut message = ChatMessage::new("playground-message")
            .author("Camila Rocha")
            .grouped(values.grouped)
            .own(values.own)
            .status(values.status)
            .time("9:12 AM")
            .child(values.text.clone());

        if values.attachment {
            message = message.attachments([ChatAttachment::new("budget.pdf").size("184 KB")]);
        }

        if values.actions {
            message = message.actions([IconButton::new(
                "playground-copy",
                "Copy message",
                IconName::ContentCopy,
            )
            .variant(ButtonVariant::Ghost)
            .size(Size::Sm)]);
        }

        let props = vec![
            playground::switch(
                "own",
                values.own,
                false,
                |view: &mut Self, value| view.values.own = value,
                cx,
            ),
            playground::segmented(
                "status",
                &STATUSES,
                values.status,
                |view: &mut Self, value| view.values.status = value,
                cx,
            ),
            playground::switch(
                "grouped",
                values.grouped,
                false,
                |view: &mut Self, value| view.values.grouped = value,
                cx,
            ),
        ];
        let content = vec![
            playground::text("text", &self.text, cx),
            playground::switch(
                "attachment",
                values.attachment,
                false,
                |view: &mut Self, value| view.values.attachment = value,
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

        playground::frame(
            "chat-message-playground",
            div()
                .flex()
                .flex_col()
                .w_full()
                .max_w(px(480.0))
                .child(message),
            props,
            content,
            values != Values::default(),
            |view: &mut Self, window, cx| {
                view.values = Values::default();
                view.text
                    .update(cx, |state, cx| state.set_value(DEFAULT_TEXT, window, cx));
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

        assert!(code.starts_with("use grid_gpui::ChatMessage;"));
        assert!(!code.contains(".own("));
        assert!(!code.contains(".status("));
        assert!(!code.contains(".grouped("));
        assert!(!code.contains(".actions("));
    }

    #[test]
    fn your_own_message_has_a_status_and_no_author() {
        let code = code(&Values {
            attachment: true,
            actions: true,
            own: true,
            ..Values::default()
        });

        assert!(code.starts_with(
            concat!(
                "use grid_gpui::{ButtonVariant, ChatAttachment, ChatMessage, ChatStatus, ",
                "IconButton, IconName, Size};"
            )
        ));
        assert!(code.contains(".status(ChatStatus::Read)"));
        assert!(code.contains(".variant(ButtonVariant::Ghost)"));
        assert!(code.contains(".size(Size::Sm)"));
        assert!(!code.contains(".author("));
        assert!(
            code.lines()
                .all(|line| line.starts_with("use ") || line.len() <= 80)
        );
    }
}
