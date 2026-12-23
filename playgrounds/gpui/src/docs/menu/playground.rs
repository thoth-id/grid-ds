use crate::playground;
use gpui::{AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window};
use grid_gpui::{ActionTone, Align, Button, IconName, InputState, Menu, MenuItem};

const LABEL: &str = "Actions";

const ALIGNS: &[(&str, Align)] = &[
    ("start", Align::Start),
    ("center", Align::Center),
    ("end", Align::End),
];
const TONES: &[(&str, ActionTone)] = &[
    ("neutral", ActionTone::Neutral),
    ("danger", ActionTone::Danger),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    align: Align,
    disabled: bool,
    icon: bool,
    shortcut: bool,
    tone: ActionTone,
}

const INITIAL: Values = Values {
    align: Align::Start,
    disabled: false,
    icon: true,
    shortcut: true,
    tone: ActionTone::Danger,
};

struct Playground {
    label: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        label: playground::text_state(LABEL, window, cx),
        values: INITIAL,
    })
    .into()
}

fn items(values: &Values) -> Vec<MenuItem> {
    let mut rename = MenuItem::new("Rename");
    let mut duplicate = MenuItem::new("Duplicate").disabled(values.disabled);
    let mut delete = MenuItem::new("Delete").tone(values.tone);

    if values.icon {
        rename = rename.icon(IconName::Edit);
        duplicate = duplicate.icon(IconName::ContentCopy);
        delete = delete.icon(IconName::Delete);
    }

    if values.shortcut {
        rename = rename.shortcut("F2");
        duplicate = duplicate.shortcut("Ctrl+D");
    }

    vec![rename, duplicate, MenuItem::separator(), delete]
}

fn item_code(label: &str, calls: &[Option<&str>]) -> String {
    let calls: String = calls.iter().flatten().copied().collect();

    format!("        MenuItem::new({label:?}){calls},\n")
}

/// Returns the code of a menu with these values, without the ones that are the default.
fn code(values: &Values, label: &str) -> String {
    let is_danger = values.tone == ActionTone::Danger;
    let mut names = Vec::new();

    if is_danger {
        names.push("ActionTone");
    }

    if values.align != Align::default() {
        names.push("Align");
    }

    names.push("Button");

    if values.icon {
        names.push("IconName");
    }

    names.extend(["Menu", "MenuItem"]);

    let align = if values.align == Align::default() {
        String::new()
    } else {
        format!("\n    .align(Align::{:?})", values.align)
    };
    let icon = |call| values.icon.then_some(call);
    let shortcut = |call| values.shortcut.then_some(call);
    let items = [
        item_code(
            "Rename",
            &[icon(".icon(IconName::Edit)"), shortcut(".shortcut(\"F2\")")],
        ),
        item_code(
            "Duplicate",
            &[
                icon(".icon(IconName::ContentCopy)"),
                shortcut(".shortcut(\"Ctrl+D\")"),
                values.disabled.then_some(".disabled(true)"),
            ],
        ),
        "        MenuItem::separator(),\n".to_string(),
        item_code(
            "Delete",
            &[
                icon(".icon(IconName::Delete)"),
                is_danger.then_some(".tone(ActionTone::Danger)"),
            ],
        ),
    ]
    .concat();
    let imports = playground::use_grid(&names);

    format!(
        "{imports}\n\nMenu::new(\"actions\"){align}\n    \
         .trigger(Button::new(\"actions-button\", {label:?}))\n    \
         .label({label:?})\n    .items([\n{items}    ])"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let label = self.label.read(cx).value();
        let menu = Menu::new("playground-menu")
            .align(values.align)
            .trigger(Button::new("playground-menu-button", label.clone()))
            .label(label.clone())
            .items(items(&values));
        let props = vec![
            playground::segmented(
                "align",
                ALIGNS,
                values.align,
                |view: &mut Self, value| view.values.align = value,
                cx,
            ),
            playground::switch(
                "icon",
                values.icon,
                false,
                |view: &mut Self, value| view.values.icon = value,
                cx,
            ),
            playground::switch(
                "shortcut",
                values.shortcut,
                false,
                |view: &mut Self, value| view.values.shortcut = value,
                cx,
            ),
            playground::switch(
                "disabled",
                values.disabled,
                false,
                |view: &mut Self, value| view.values.disabled = value,
                cx,
            ),
            playground::segmented(
                "tone",
                TONES,
                values.tone,
                |view: &mut Self, value| view.values.tone = value,
                cx,
            ),
        ];
        let content = vec![playground::text("label", &self.label, cx)];
        let is_changed = values != INITIAL || label != LABEL;
        let source = code(&values, &label);

        playground::frame(
            "menu-playground",
            menu,
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.label
                    .update(cx, |label, cx| label.set_value(LABEL, window, cx));
            },
            source,
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const PLAIN: Values = Values {
        align: Align::Start,
        disabled: false,
        icon: false,
        shortcut: false,
        tone: ActionTone::Neutral,
    };

    #[test]
    fn default_values_are_left_out_of_the_code() {
        let code = code(&PLAIN, LABEL);

        assert!(code.starts_with("use grid_gpui::{Button, Menu, MenuItem};"));
        assert!(code.contains("MenuItem::new(\"Rename\"),"));
        assert!(!code.contains(".align("));
        assert!(!code.contains(".disabled("));
    }

    #[test]
    fn every_type_the_code_names_is_imported() {
        let values = Values {
            align: Align::End,
            disabled: true,
            ..INITIAL
        };

        let code = code(&values, "Say \"hi\"");

        assert!(code.starts_with(
            "use grid_gpui::{ActionTone, Align, Button, IconName, Menu, MenuItem};"
        ));
        assert!(code.contains(".align(Align::End)"));
        assert!(code.contains("Button::new(\"actions-button\", \"Say \\\"hi\\\"\")"));
        assert!(code.contains(".shortcut(\"Ctrl+D\").disabled(true),"));
    }
}
