use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, px,
};
use grid_gpui::{
    Button, InputState, KeyboardShortcuts, KeyboardShortcutsGroup, KeyboardShortcutsItem,
};

const HOTKEYS: &[(&str, Option<&str>)] = &[("?", Some("?")), ("h", Some("h")), ("off", None)];
const WIDTHS: &[(&str, Option<u16>)] = &[("not set", None), ("420", Some(420))];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    hotkey: Option<&'static str>,
    width: Option<u16>,
}

const INITIAL: Values = Values {
    hotkey: Some("?"),
    width: None,
};

struct Playground {
    title: Entity<InputState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Playground {
        title: playground::text_state("", window, cx),
        values: INITIAL,
    })
    .into()
}

/// Returns the code of the dialog with these values, without the ones that are the default.
fn code(values: &Values, title: &str) -> String {
    let mut calls = match values.hotkey {
        Some("?") => String::new(),
        Some(hotkey) => format!("\n    .hotkey({hotkey:?})"),
        None => "\n    .hotkey(None)".to_string(),
    };

    if !title.is_empty() {
        calls.push_str(&format!("\n    .title({title:?})"));
    }

    if let Some(width) = values.width {
        calls.push_str(&format!("\n    .width(px({width}.0))"));
    }

    let gpui_use = if values.width.is_some() {
        "use gpui::px;\n"
    } else {
        ""
    };
    let imports = playground::use_grid(&[
        "Button",
        "KeyboardShortcuts",
        "KeyboardShortcutsGroup",
        "KeyboardShortcutsItem",
    ]);

    format!(
        "{gpui_use}{imports}\n\nKeyboardShortcuts::new(\"shortcuts\")\n    .groups([\n        KeyboardShortcutsGroup::new(\"Navigation\")\n            .items([KeyboardShortcutsItem::new(\"Go to dashboard\", \"G D\")]),\n        KeyboardShortcutsGroup::new(\"Orders\")\n            .items([KeyboardShortcutsItem::new(\"New order\", \"N\")]),\n    ]){calls}\n    .trigger(Button::new(\"show-shortcuts\", \"Shortcuts\"))"
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let title: SharedString = self.title.read(cx).value();
        let mut dialog = KeyboardShortcuts::new("playground-shortcuts")
            .groups([
                KeyboardShortcutsGroup::new("Navigation")
                    .items([KeyboardShortcutsItem::new("Go to dashboard", "G D")]),
                KeyboardShortcutsGroup::new("Orders")
                    .items([KeyboardShortcutsItem::new("New order", "N")]),
            ])
            .hotkey(values.hotkey)
            .trigger(Button::new("playground-show-shortcuts", "Shortcuts"));

        if !title.is_empty() {
            dialog = dialog.title(title.clone());
        }

        if let Some(width) = values.width {
            dialog = dialog.width(px(width.into()));
        }

        let props = vec![
            playground::segmented(
                "hotkey",
                HOTKEYS,
                values.hotkey,
                |view: &mut Self, value| view.values.hotkey = value,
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
        let content = vec![playground::text("title", &self.title, cx)];
        let is_changed = values != INITIAL || !title.is_empty();
        let source = code(&values, &title);

        playground::frame(
            "keyboard-shortcuts-playground",
            dialog,
            props,
            content,
            is_changed,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view.title
                    .update(cx, |title, cx| title.set_value("", window, cx));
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
        let code = code(&INITIAL, "");

        assert!(code.starts_with("use grid_gpui::{"));
        assert!(code.contains("]),\n    ])\n    .trigger"));
        assert!(!code.contains(".hotkey"));
        assert!(!code.contains(".title"));
        assert!(!code.contains(".width"));
    }

    #[test]
    fn a_turned_off_hotkey_is_written() {
        let values = Values {
            hotkey: None,
            ..INITIAL
        };

        assert!(code(&values, "").contains(".hotkey(None)"));
    }

    #[test]
    fn changed_values_are_written_and_imported() {
        let values = Values {
            hotkey: Some("h"),
            width: Some(420),
        };

        let code = code(&values, "Keys");

        assert!(code.starts_with("use gpui::px;\n"));
        assert!(code.contains(".hotkey(\"h\")\n    .title(\"Keys\")\n    .width(px(420.0))"));
    }
}
