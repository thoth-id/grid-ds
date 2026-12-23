use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};
use grid_gpui::{IconName, MenuItem, Menubar, MenubarMenu};

type Row = (&'static str, IconName, &'static str, &'static str);

/// Name of each menu, and the label, icon, icon name in code and keys of its rows.
const MENUS: [(&str, [Row; 2]); 2] = [
    (
        "File",
        [
            ("New file", IconName::Add, "Add", "⌘N"),
            ("Download", IconName::Download, "Download", "⌘D"),
        ],
    ),
    (
        "Edit",
        [
            ("Rename", IconName::Edit, "Edit", "F2"),
            ("Copy", IconName::ContentCopy, "ContentCopy", "⌘C"),
        ],
    ),
];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    disabled: bool,
    icons: bool,
    shortcuts: bool,
}

const INITIAL: Values = Values {
    disabled: false,
    icons: false,
    shortcuts: true,
};

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground { values: INITIAL }).into()
}

/// Returns the code of a menubar with these values.
fn code(values: &Values) -> String {
    let mut names = Vec::new();

    if values.icons {
        names.push("IconName");
    }

    names.extend(["MenuItem", "Menubar", "MenubarMenu"]);

    let menus: String = MENUS
        .iter()
        .map(|(name, rows)| {
            let items: String = rows
                .iter()
                .enumerate()
                .map(|(index, (label, _, icon, keys))| {
                    let mut item = format!("MenuItem::new({label:?})");

                    if values.icons {
                        item.push_str(&format!(".icon(IconName::{icon})"));
                    }

                    if values.shortcuts {
                        item.push_str(&format!(".shortcut({keys:?})"));
                    }

                    if values.disabled && index == 1 {
                        item.push_str(".disabled(true)");
                    }

                    format!("\n        {item},")
                })
                .collect();

            format!("\n    .menu(MenubarMenu::new({name:?}).items([{items}\n    ]))")
        })
        .collect();
    let imports = playground::use_grid(&names);

    format!("{imports}\n\nMenubar::new(\"editor\")\n    .label(\"Editor\"){menus}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let bar = MENUS.iter().fold(
            Menubar::new("playground-menubar").label("Editor"),
            |bar, (name, rows)| {
                let items = rows.iter().enumerate().map(|(index, (label, icon, _, keys))| {
                    let mut item = MenuItem::new(*label).disabled(values.disabled && index == 1);

                    if values.icons {
                        item = item.icon(*icon);
                    }

                    if values.shortcuts {
                        item = item.shortcut(*keys);
                    }

                    item
                });

                bar.menu(MenubarMenu::new(*name).items(items))
            },
        );
        let props = vec![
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

        playground::frame(
            "menubar-playground",
            bar,
            props,
            Vec::new(),
            values != INITIAL,
            |view: &mut Self, _, _| view.values = INITIAL,
            code(&values),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn switched_off_props_are_left_out_of_the_code() {
        let code = code(&Values {
            shortcuts: false,
            ..INITIAL
        });

        assert!(code.starts_with("use grid_gpui::{MenuItem, Menubar, MenubarMenu};"));
        assert_eq!(code.matches("MenuItem::new(").count(), 4);
        assert!(!code.contains(".icon("));
        assert!(!code.contains(".shortcut("));
        assert!(!code.contains(".disabled("));
    }
}
