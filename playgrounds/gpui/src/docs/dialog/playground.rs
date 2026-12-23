use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window,
    prelude::*,
};
use grid_gpui::{
    ActionTone, Button, ButtonVariant, Dialog, DialogContent, DialogDescription, DialogFooter,
    DialogHeader, DialogSide, DialogTitle, InputState, close_dialog,
};

const TITLE: &str = "Delete project?";
const DESCRIPTION: &str = "This removes Q4 report and its 12 files.";

const SIDES: &[(&str, Option<DialogSide>)] = &[
    ("not set", None),
    ("right", Some(DialogSide::Right)),
    ("left", Some(DialogSide::Left)),
    ("bottom", Some(DialogSide::Bottom)),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    dismissible: bool,
    show_close: bool,
    side: Option<DialogSide>,
}

const INITIAL: Values = Values {
    dismissible: true,
    show_close: true,
    side: None,
};

struct Playground {
    description: Entity<InputState>,
    title: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        description: playground::text_state(DESCRIPTION, window, cx),
        title: playground::text_state(TITLE, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a dialog with these values, without the ones that are the default.
fn code(values: &Values, title: &str, description: &str) -> String {
    let mut names = vec![
        "ActionTone",
        "Button",
        "ButtonVariant",
        "Dialog",
        "DialogContent",
        "DialogDescription",
        "DialogFooter",
        "DialogHeader",
    ];
    let mut calls = String::new();

    if let Some(side) = values.side {
        names.push("DialogSide");
        calls.push_str(&format!("\n    .side(DialogSide::{side:?})"));
    }

    if !values.dismissible {
        calls.push_str("\n    .dismissible(false)");
    }

    if !values.show_close {
        calls.push_str("\n    .show_close(false)");
    }

    names.extend(["DialogTitle", "close_dialog"]);

    let imports = playground::use_grid(&names);

    format!(
        r#"use gpui::ParentElement;
{imports}

Dialog::new("delete"){calls}
    .label({title:?})
    .trigger(Button::new("open", "Open dialog"))
    .child(DialogHeader::new().child(DialogTitle::new({title:?})))
    .child(DialogContent::new().child(DialogDescription::new({description:?})))
    .child(
        DialogFooter::new()
            .child(Button::new("cancel", "Cancel").on_click(|_, window, cx| close_dialog(window, cx)))
            .child(
                Button::new("confirm", "Delete project")
                    .variant(ButtonVariant::Primary)
                    .tone(ActionTone::Danger)
                    .on_click(|_, window, cx| close_dialog(window, cx)),
            ),
    )"#
    )
}

fn preview(values: Values, title: SharedString, description: SharedString) -> Dialog {
    let dialog = Dialog::new("playground-dialog")
        .dismissible(values.dismissible)
        .show_close(values.show_close)
        .label(title.clone())
        .trigger(Button::new("playground-open", "Open dialog"))
        .child(DialogHeader::new().child(DialogTitle::new(title)))
        .child(DialogContent::new().child(DialogDescription::new(description)))
        .child(
            DialogFooter::new()
                .child(
                    Button::new("playground-cancel", "Cancel")
                        .on_click(|_, window, cx| close_dialog(window, cx)),
                )
                .child(
                    Button::new("playground-confirm", "Delete project")
                        .variant(ButtonVariant::Primary)
                        .tone(ActionTone::Danger)
                        .on_click(|_, window, cx| close_dialog(window, cx)),
                ),
        );

    match values.side {
        Some(side) => dialog.side(side),
        None => dialog,
    }
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let title = self.title.read(cx).value();
        let description = self.description.read(cx).value();
        let props = vec![
            playground::select(
                "side",
                SIDES,
                values.side,
                |view: &mut Self, value| view.values.side = value,
                cx,
            ),
            playground::switch(
                "dismissible",
                values.dismissible,
                false,
                |view: &mut Self, value| view.values.dismissible = value,
                cx,
            ),
            playground::switch(
                "show_close",
                values.show_close,
                !values.dismissible,
                |view: &mut Self, value| view.values.show_close = value,
                cx,
            ),
        ];
        let content = vec![
            playground::text("title", &self.title, cx),
            playground::text("description", &self.description, cx),
        ];
        let is_changed = values != INITIAL || title != TITLE || description != DESCRIPTION;
        let source = code(&values, &title, &description);

        playground::frame(
            "dialog-playground",
            preview(values, title, description),
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.title
                    .update(cx, |title, cx| title.set_value(TITLE, window, cx));
                view.description.update(cx, |description, cx| {
                    description.set_value(DESCRIPTION, window, cx)
                });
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
        let code = code(&INITIAL, TITLE, DESCRIPTION);

        assert!(!code.contains("DialogSide"));
        assert!(!code.contains("dismissible"));
        assert!(!code.contains("show_close"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            dismissible: false,
            show_close: false,
            side: Some(DialogSide::Left),
        };

        let code = code(&values, TITLE, DESCRIPTION);

        assert!(code.contains("DialogHeader, DialogSide, DialogTitle, close_dialog,"));
        assert!(code.contains(".side(DialogSide::Left)\n    .dismissible(false)"));
        assert!(code.contains(".show_close(false)"));
    }
}
