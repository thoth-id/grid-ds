use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window,
};
use grid_gpui::{ActionSheet, ActionTone, Button, IconName, InputState, SheetAction};

const TITLE: &str = "Order 4807";
const FALLBACK_TITLE: &str = "Order actions";

const ACTIONS: [(&str, IconName); 3] = [
    ("Share order", IconName::Share),
    ("Repeat order", IconName::Replay),
    ("Cancel order", IconName::Delete),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    danger: bool,
    icons: bool,
}

const INITIAL: Values = Values {
    danger: true,
    icons: true,
};

struct Playground {
    cancel_label: Entity<InputState>,
    description: Entity<InputState>,
    title: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        cancel_label: playground::text_state("", window, cx),
        description: playground::text_state("", window, cx),
        title: playground::text_state(TITLE, window, cx),
        values: INITIAL,
    })
    .into()
}

fn is_danger(values: &Values, label: &str) -> bool {
    values.danger && label == "Cancel order"
}

/// Returns the code of a sheet with these values, without the ones that are the default.
fn code(values: &Values, title: &str, description: &str, cancel_label: &str) -> String {
    let title = if title.is_empty() {
        FALLBACK_TITLE
    } else {
        title
    };
    let mut names = Vec::new();

    names.push("ActionSheet");

    if values.danger {
        names.insert(1, "ActionTone");
    }

    names.push("Button");

    if values.icons {
        names.push("IconName");
    }

    names.push("SheetAction");

    let mut calls = String::new();

    if !description.is_empty() {
        calls.push_str(&format!("\n    .description({description:?})"));
    }

    if !cancel_label.is_empty() {
        calls.push_str(&format!("\n    .cancel_label({cancel_label:?})"));
    }

    let rows: String = ACTIONS
        .iter()
        .map(|&(label, icon)| {
            let mut row = format!("        SheetAction::new({label:?})");

            if values.icons {
                row.push_str(&format!("\n            .icon(IconName::{icon:?})"));
            }

            if is_danger(values, label) {
                row.push_str("\n            .tone(ActionTone::Danger)");
            }

            row.push_str(",\n");
            row
        })
        .collect();
    let imports = playground::use_grid(&names);

    format!(
        "{imports}\n\nActionSheet::new(\"order\", {title:?}){calls}\n    .actions([\n{rows}    ])\n    .trigger(Button::new(\"order-options\", \"Order options\"))"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let title: SharedString = self.title.read(cx).value();
        let description: SharedString = self.description.read(cx).value();
        let cancel_label: SharedString = self.cancel_label.read(cx).value();
        let actions = ACTIONS.map(|(label, icon)| {
            let mut action = SheetAction::new(label);

            if values.icons {
                action = action.icon(icon);
            }

            if is_danger(&values, label) {
                action = action.tone(ActionTone::Danger);
            }

            action
        });
        let shown_title = if title.is_empty() {
            SharedString::from(FALLBACK_TITLE)
        } else {
            title.clone()
        };
        let mut sheet = ActionSheet::new("playground-sheet", shown_title)
            .actions(actions)
            .trigger(Button::new("playground-options", "Order options"));

        if !description.is_empty() {
            sheet = sheet.description(description.clone());
        }

        if !cancel_label.is_empty() {
            sheet = sheet.cancel_label(cancel_label.clone());
        }

        let props = vec![
            playground::switch(
                "icons",
                values.icons,
                false,
                |view: &mut Self, value| view.values.icons = value,
                cx,
            ),
            playground::switch(
                "danger",
                values.danger,
                false,
                |view: &mut Self, value| view.values.danger = value,
                cx,
            ),
        ];
        let content = vec![
            playground::text("title", &self.title, cx),
            playground::text("description", &self.description, cx),
            playground::text("cancel_label", &self.cancel_label, cx),
        ];
        let is_changed = values != INITIAL
            || title != TITLE
            || !description.is_empty()
            || !cancel_label.is_empty();
        let source = code(&values, &title, &description, &cancel_label);

        playground::frame(
            "action-sheet-playground",
            sheet,
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.title
                    .update(cx, |text, cx| text.set_value(TITLE, window, cx));
                view.description
                    .update(cx, |text, cx| text.set_value("", window, cx));
                view.cancel_label
                    .update(cx, |text, cx| text.set_value("", window, cx));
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
        let values = Values {
            danger: false,
            icons: false,
        };

        let code = code(&values, TITLE, "", "");

        assert!(code.starts_with("use grid_gpui::{ActionSheet, Button, SheetAction};"));
        assert!(!code.contains(".description"));
        assert!(!code.contains(".cancel_label"));
        assert!(!code.contains(".icon"));
    }

    #[test]
    fn an_empty_title_gets_a_name() {
        let code = code(&INITIAL, "", "Pick one.", "Back");

        assert!(code.starts_with(
            "use grid_gpui::{ActionSheet, ActionTone, Button, IconName, SheetAction};"
        ));
        assert!(code.contains("ActionSheet::new(\"order\", \"Order actions\")"));
        assert!(code.contains(".description(\"Pick one.\")\n    .cancel_label(\"Back\")"));
    }
}
