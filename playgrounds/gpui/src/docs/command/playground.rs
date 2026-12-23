use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{Button, Command, CommandGroup, CommandItem, IconName, InputState};

const PLACEHOLDER: &str = "Type a command or search";

/// Label, icon, its name in code and keys of each item.
const ITEMS: [(&str, IconName, &str, &str); 3] = [
    ("Dashboard", IconName::Home, "Home", "G D"),
    ("Orders", IconName::Inbox, "Inbox", "G O"),
    ("New order", IconName::Add, "Add", "N"),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    icons: bool,
    inline: bool,
    shortcuts: bool,
}

const INITIAL: Values = Values {
    disabled: false,
    icons: true,
    inline: true,
    shortcuts: true,
};

struct Playground {
    placeholder: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        placeholder: playground::text_state(PLACEHOLDER, window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of a command list with these values.
fn code(values: &Values, placeholder: &str) -> String {
    let mut names = Vec::new();

    if !values.inline {
        names.push("Button");
    }

    names.extend(["Command", "CommandGroup", "CommandItem"]);

    if values.icons {
        names.push("IconName");
    }

    let mut calls = String::new();

    if values.inline {
        calls.push_str("\n    .inline(true)");
    }

    if placeholder != PLACEHOLDER {
        calls.push_str(&format!("\n    .placeholder({placeholder:?})"));
    }

    calls.push_str("\n    .groups([CommandGroup::new(\"Go to\").items([");

    for (index, (label, _, icon, keys)) in ITEMS.iter().enumerate() {
        let mut item = vec![format!("CommandItem::new({label:?})")];

        if values.icons {
            item.push(format!(".icon(IconName::{icon})"));
        }

        if values.shortcuts {
            item.push(format!(".shortcut({keys:?})"));
        }

        if values.disabled && index == 1 {
            item.push(".disabled(true)".to_string());
        }

        let line = item.concat();

        if line.len() <= 80 {
            calls.push_str(&format!("\n        {line},"));
        } else {
            calls.push_str(&format!("\n        {},", item.join("\n            ")));
        }
    }

    calls.push_str("\n    ])])");

    if !values.inline {
        calls.push_str("\n    .trigger(Button::new(\"search-button\", \"Search\"))");
    }

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nCommand::new(\"search\"){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let placeholder: SharedString = self.placeholder.read(cx).value();
        let items = ITEMS
            .iter()
            .enumerate()
            .map(|(index, (label, icon, _, keys))| {
                let mut item = CommandItem::new(*label).disabled(values.disabled && index == 1);

                if values.icons {
                    item = item.icon(*icon);
                }

                if values.shortcuts {
                    item = item.shortcut(*keys);
                }

                item
            });
        // The field keeps its first placeholder, so a new text needs a new id.
        let mut command = Command::new(SharedString::from(format!("playground-{placeholder}")))
            .inline(values.inline)
            .placeholder(placeholder.clone())
            .groups([CommandGroup::new("Go to").items(items)]);

        if !values.inline {
            command = command.trigger(Button::new("playground-search", "Search"));
        }

        let props = vec![
            playground::switch(
                "inline",
                values.inline,
                false,
                |view: &mut Self, value| view.values.inline = value,
                cx,
            ),
            playground::switch(
                "icons",
                values.icons,
                false,
                |view: &mut Self, value| view.values.icons = value,
                cx,
            ),
            playground::switch(
                "shortcuts",
                values.shortcuts,
                false,
                |view: &mut Self, value| view.values.shortcuts = value,
                cx,
            ),
            playground::switch(
                "disabled",
                values.disabled,
                false,
                |view: &mut Self, value| view.values.disabled = value,
                cx,
            ),
        ];
        let content = vec![playground::text("placeholder", &self.placeholder, cx)];
        let is_changed = values != INITIAL || placeholder != PLACEHOLDER;
        let preview = div().flex().justify_center().w_full().child(
            div()
                .when(values.inline, |preview| preview.w_full().max_w(px(420.0)))
                .child(command),
        );

        playground::frame(
            "command-playground",
            preview,
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.placeholder.update(cx, |placeholder, cx| {
                    placeholder.set_value(PLACEHOLDER, window, cx)
                });
            },
            code(&values, &placeholder),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn an_inline_list_needs_no_trigger() {
        let code = code(&INITIAL, PLACEHOLDER);

        assert!(code.starts_with("use grid_gpui::{Command, CommandGroup, CommandItem, IconName};"));
        assert!(code.contains(".inline(true)"));
        assert!(!code.contains(".trigger("));
        assert!(!code.contains(".placeholder("));
    }

    #[test]
    fn a_modal_has_a_trigger_and_keeps_a_new_placeholder() {
        let code = code(
            &Values {
                inline: false,
                disabled: true,
                ..INITIAL
            },
            "Find",
        );

        assert!(code.contains("Button, Command"));
        assert!(code.contains(".trigger(Button::new("));
        assert!(code.contains(".placeholder(\"Find\")"));
        assert_eq!(code.matches(".disabled(true)").count(), 1);
    }
}
