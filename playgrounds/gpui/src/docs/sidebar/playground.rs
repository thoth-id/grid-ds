use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, FontWeight, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{IconName, Sidebar, SidebarFooter, SidebarHeader, SidebarItem, SidebarSection};

/// Label, icon, its name in code, badge and keys of each item.
const ITEMS: [(&str, IconName, &str, Option<&str>, &str); 4] = [
    ("Dashboard", IconName::Home, "Home", None, "G D"),
    ("Orders", IconName::Inbox, "Inbox", Some("12"), "G O"),
    ("Members", IconName::Person, "Person", None, "G M"),
    ("Files", IconName::Folder, "Folder", None, "G F"),
];

const SECTIONS: [&str; 2] = ["Work", "Workspace"];

#[derive(Clone, Copy, PartialEq)]
struct Values {
    badges: bool,
    collapsed: bool,
    footer: bool,
    header: bool,
    icons: bool,
    labels: bool,
    shortcuts: bool,
}

const INITIAL: Values = Values {
    badges: true,
    collapsed: false,
    footer: true,
    header: true,
    icons: true,
    labels: true,
    shortcuts: false,
};

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground { values: INITIAL }).into()
}

/// Returns the code of a sidebar with these values.
fn code(values: &Values) -> String {
    let mut names = Vec::new();
    let mut calls = String::new();

    if values.icons {
        names.push("IconName");
    }

    names.push("Sidebar");

    if values.footer {
        names.push("SidebarFooter");
    }

    if values.header {
        names.push("SidebarHeader");
    }

    names.extend(["SidebarItem", "SidebarSection"]);

    if values.collapsed {
        calls.push_str("\n    .collapsed(true)");
    }

    for (section, items) in ITEMS.chunks(2).enumerate() {
        calls.push_str("\n    .section(\n        SidebarSection::new()");

        if values.labels {
            calls.push_str(&format!("\n            .label({:?})", SECTIONS[section]));
        }

        for (label, _, icon, badge, keys) in items {
            let id = label.to_lowercase();
            let mut item = vec![format!("SidebarItem::new({id:?}, {label:?})")];

            if values.icons {
                item.push(format!(".icon(IconName::{icon})"));
            }

            if let Some(badge) = badge.filter(|_| values.badges) {
                item.push(format!(".badge({badge:?})"));
            }

            if values.shortcuts {
                item.push(format!(".shortcut({keys:?})"));
            }

            if *label == ITEMS[0].0 {
                item.push(".active(true)".to_string());
            }

            let line = item.concat();

            if line.len() <= 80 {
                calls.push_str(&format!("\n            .item({line})"));
            } else {
                calls.push_str(&format!(
                    "\n            .item(\n                {},\n            )",
                    item.join("\n                    ")
                ));
            }
        }

        calls.push_str(",\n    )");
    }

    if values.header {
        calls.push_str("\n    .child(SidebarHeader::new().child(\"Acme Ltda.\"))");
    }

    if values.footer {
        calls.push_str("\n    .child(SidebarFooter::new().child(\"Maria Souza\"))");
    }

    let imports = playground::use_grid(&names);

    format!("{imports}\n\nSidebar::new(\"main\"){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let sections = ITEMS.chunks(2).enumerate().map(|(section, items)| {
            let items = items.iter().map(|(label, icon, _, badge, keys)| {
                let mut item = SidebarItem::new(*label, *label).active(*label == ITEMS[0].0);

                if values.icons {
                    item = item.icon(*icon);
                }

                if let Some(badge) = badge.filter(|_| values.badges) {
                    item = item.badge(badge);
                }

                if values.shortcuts {
                    item = item.shortcut(*keys);
                }

                item
            });
            let group = SidebarSection::new().items(items);

            if values.labels {
                group.label(SECTIONS[section])
            } else {
                group
            }
        });
        let mut sidebar = Sidebar::new("playground-sidebar")
            .collapsed(values.collapsed)
            .sections(sections);

        if values.header {
            sidebar = sidebar.child(
                SidebarHeader::new().child(
                    div()
                        .font_weight(FontWeight::SEMIBOLD)
                        .child("Acme Ltda."),
                ),
            );
        }

        if values.footer {
            sidebar = sidebar.child(SidebarFooter::new().child("Maria Souza"));
        }

        let props = vec![
            playground::switch(
                "collapsed",
                values.collapsed,
                false,
                |view: &mut Self, value| view.values.collapsed = value,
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
                "badges",
                values.badges,
                false,
                |view: &mut Self, value| view.values.badges = value,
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
                "labels",
                values.labels,
                false,
                |view: &mut Self, value| view.values.labels = value,
                cx,
            ),
            playground::switch(
                "header",
                values.header,
                false,
                |view: &mut Self, value| view.values.header = value,
                cx,
            ),
            playground::switch(
                "footer",
                values.footer,
                false,
                |view: &mut Self, value| view.values.footer = value,
                cx,
            ),
        ];

        playground::frame(
            "sidebar-playground",
            div().h(px(320.0)).child(sidebar),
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
    fn switched_off_parts_are_left_out_of_the_code() {
        let code = code(&Values {
            badges: false,
            collapsed: false,
            footer: false,
            header: false,
            icons: false,
            labels: false,
            shortcuts: false,
        });

        assert!(code.starts_with("use grid_gpui::{Sidebar, SidebarItem, SidebarSection};"));
        assert_eq!(code.matches(".item(").count(), 4);
        assert!(!code.contains(".label("));
        assert!(!code.contains(".badge("));
        assert!(!code.contains(".collapsed("));
        assert!(!code.contains(".child("));
    }

    #[test]
    fn a_long_item_breaks_into_lines() {
        let code = code(&Values {
            shortcuts: true,
            ..INITIAL
        });

        assert!(code.lines().all(|line| line.len() <= 100));
    }
}
