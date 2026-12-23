use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, px,
};
use grid_gpui::{Button, Confirm, InputState};

const TITLE: &str = "Delete project?";
const DESCRIPTION: &str = "This removes Q4 report and its 12 files.";
const ACTION: &str = "Delete project";
const CANCEL: &str = "Cancel";

const WIDTHS: &[(&str, Option<u16>)] = &[("not set", None), ("360", Some(360)), ("560", Some(560))];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    destructive: bool,
    width: Option<u16>,
}

const INITIAL: Values = Values {
    destructive: true,
    width: None,
};

#[derive(Clone, PartialEq)]
struct Content {
    action: SharedString,
    cancel: SharedString,
    description: SharedString,
    title: SharedString,
}

struct Playground {
    action: Entity<InputState>,
    cancel: Entity<InputState>,
    description: Entity<InputState>,
    title: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        action: playground::text_state(ACTION, window, cx),
        cancel: playground::text_state(CANCEL, window, cx),
        description: playground::text_state(DESCRIPTION, window, cx),
        title: playground::text_state(TITLE, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the label to set, or none when the component writes it by itself.
fn custom<'a>(label: &'a str, default: &str) -> Option<&'a str> {
    Some(label).filter(|label| !label.is_empty() && *label != default)
}

/// Returns the code of a confirmation with these values, without the ones that are the default.
fn code(values: &Values, content: &Content) -> String {
    let mut calls = String::new();

    if values.destructive {
        calls.push_str("\n    .destructive(true)");
    }

    if let Some(label) = custom(&content.action, "Confirm") {
        calls.push_str(&format!("\n    .action_label({label:?})"));
    }

    if let Some(label) = custom(&content.cancel, CANCEL) {
        calls.push_str(&format!("\n    .cancel_label({label:?})"));
    }

    if let Some(width) = values.width {
        calls.push_str(&format!("\n    .width(px({width}.0))"));
    }

    let imports = playground::use_grid(&["Button", "Confirm"]);
    let px = if values.width.is_some() {
        "use gpui::px;\n"
    } else {
        ""
    };
    let title = content.title.as_ref();
    let description = content.description.as_ref();

    format!(
        "{px}{imports}\n\nConfirm::new(\"delete\", {title:?}, {description:?}){calls}\n    \
         .trigger(Button::new(\"open\", \"Open confirmation\"))"
    )
}

fn preview(values: Values, content: &Content) -> Confirm {
    let mut confirm = Confirm::new(
        "playground-confirm-dialog",
        content.title.clone(),
        content.description.clone(),
    )
    .destructive(values.destructive)
    .trigger(Button::new("playground-open", "Open confirmation"));

    if let Some(label) = custom(&content.action, "Confirm") {
        confirm = confirm.action_label(label.to_string());
    }

    if let Some(label) = custom(&content.cancel, CANCEL) {
        confirm = confirm.cancel_label(label.to_string());
    }

    match values.width {
        Some(width) => confirm.width(px(width.into())),
        None => confirm,
    }
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let content = Content {
            action: self.action.read(cx).value(),
            cancel: self.cancel.read(cx).value(),
            description: self.description.read(cx).value(),
            title: self.title.read(cx).value(),
        };
        let props = vec![
            playground::switch(
                "destructive",
                values.destructive,
                false,
                |view: &mut Self, value| view.values.destructive = value,
                cx,
            ),
            playground::segmented(
                "width",
                WIDTHS,
                values.width,
                |view: &mut Self, value| view.values.width = value,
                cx,
            ),
        ];
        let fields = vec![
            playground::text("title", &self.title, cx),
            playground::text("description", &self.description, cx),
            playground::text("action_label", &self.action, cx),
            playground::text("cancel_label", &self.cancel, cx),
        ];
        let is_changed = values != INITIAL
            || content.title != TITLE
            || content.description != DESCRIPTION
            || content.action != ACTION
            || content.cancel != CANCEL;
        let source = code(&values, &content);

        playground::frame(
            "confirm-playground",
            preview(values, &content),
            props,
            fields,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;

                for (state, value) in [
                    (&view.title, TITLE),
                    (&view.description, DESCRIPTION),
                    (&view.action, ACTION),
                    (&view.cancel, CANCEL),
                ] {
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

    fn content(action: &'static str) -> Content {
        Content {
            action: action.into(),
            cancel: CANCEL.into(),
            description: DESCRIPTION.into(),
            title: "Delete \"Q4\"?".into(),
        }
    }

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let values = Values {
            destructive: false,
            width: None,
        };

        let code = code(&values, &content("Confirm"));

        assert!(code.starts_with("use grid_gpui::{Button, Confirm};"));
        assert!(code.contains("Confirm::new(\"delete\", \"Delete \\\"Q4\\\"?\", "));
        assert!(!code.contains("destructive"));
        assert!(!code.contains("_label"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            destructive: true,
            width: Some(560),
        };

        let code = code(&values, &content(ACTION));

        assert!(code.starts_with("use gpui::px;\n"));
        assert!(code.contains(".destructive(true)\n    .action_label(\"Delete project\")"));
        assert!(code.contains(".width(px(560.0))"));
    }
}
