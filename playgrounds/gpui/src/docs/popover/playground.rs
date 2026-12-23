use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, prelude::*, px,
};
use grid_gpui::{Align, Button, InputState, Popover};

const TRIGGER: &str = "File details";
const CONTENT: &str = "Uploaded by Ana Souza on 3 March.";

const ALIGNS: &[(&str, Align)] = &[
    ("start", Align::Start),
    ("center", Align::Center),
    ("end", Align::End),
];
const WIDTHS: &[(&str, Option<u16>)] = &[("not set", None), ("320", Some(320)), ("400", Some(400))];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    align: Align,
    width: Option<u16>,
}

const INITIAL: Values = Values {
    align: Align::Start,
    width: None,
};

struct Playground {
    content: Entity<InputState>,
    trigger: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        content: playground::text_state(CONTENT, window, cx),
        trigger: playground::text_state(TRIGGER, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a popover with these values, without the ones that are the default.
fn code(values: &Values, trigger: &str, content: &str) -> String {
    let mut names = Vec::new();
    let mut calls = String::new();

    if values.align != Align::default() {
        names.push("Align");
        calls.push_str(&format!("\n    .align(Align::{:?})", values.align));
    }

    names.extend(["Button", "Popover"]);
    calls.push_str("\n    .label(\"File details\")");

    if let Some(width) = values.width {
        calls.push_str(&format!("\n    .width(px({width}.0))"));
    }

    let imports = playground::use_grid(&names);
    let gpui = if values.width.is_some() {
        "use gpui::{ParentElement, px};"
    } else {
        "use gpui::ParentElement;"
    };

    format!(
        "{gpui}\n{imports}\n\nPopover::new(\"details\"){calls}\n    \
         .trigger(Button::new(\"open\", {trigger:?}))\n    .child({content:?})"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let trigger = self.trigger.read(cx).value();
        let content = self.content.read(cx).value();
        let popover = Popover::new("playground-popover")
            .align(values.align)
            .label("File details")
            .trigger(Button::new("playground-popover-button", trigger.clone()))
            .child(content.clone());
        let popover = match values.width {
            Some(width) => popover.width(px(width.into())),
            None => popover,
        };
        let props = vec![
            playground::segmented(
                "align",
                ALIGNS,
                values.align,
                |view: &mut Self, value| view.values.align = value,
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
            playground::text("trigger", &self.trigger, cx),
            playground::text("content", &self.content, cx),
        ];
        let is_changed = values != INITIAL || trigger != TRIGGER || content != CONTENT;
        let source = code(&values, &trigger, &content);

        playground::frame(
            "popover-playground",
            popover,
            props,
            fields,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.trigger
                    .update(cx, |trigger, cx| trigger.set_value(TRIGGER, window, cx));
                view.content
                    .update(cx, |content, cx| content.set_value(CONTENT, window, cx));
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
        let code = code(&INITIAL, TRIGGER, CONTENT);

        assert!(code.starts_with("use gpui::ParentElement;\nuse grid_gpui::{Button, Popover};"));
        assert!(!code.contains(".align("));
        assert!(!code.contains(".width("));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            align: Align::End,
            width: Some(400),
        };

        let code = code(&values, TRIGGER, "A \"new\" file");

        assert!(code.contains("use grid_gpui::{Align, Button, Popover};"));
        assert!(code.contains(".align(Align::End)"));
        assert!(code.contains(".width(px(400.0))"));
        assert!(code.ends_with(".child(\"A \\\"new\\\" file\")"));
    }
}
