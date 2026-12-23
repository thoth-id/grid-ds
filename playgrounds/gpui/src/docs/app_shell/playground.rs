use crate::playground;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{
    ActiveTheme, AppShell, AppShellActions, AppShellAside, AppShellContent, AppShellTabBar, BreadcrumbItem,
    ButtonVariant, IconButton, IconName, SidebarItem, SidebarSection, TabBar, TabBarItem, tokens,
};

#[derive(Clone, Copy, PartialEq)]
struct Values {
    actions: bool,
    aside: bool,
    breadcrumb: bool,
    phone: bool,
    tab_bar: bool,
}

const INITIAL: Values = Values {
    actions: true,
    aside: false,
    breadcrumb: true,
    phone: false,
    tab_bar: true,
};

struct Playground {
    values: Values,
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Playground { values: INITIAL }).into()
}

/// Returns the code of a shell with these values.
fn code(values: &Values) -> String {
    let has_tab_bar = values.phone && values.tab_bar;
    let mut names = vec!["AppShell"];
    let mut calls = String::new();

    if values.actions {
        names.push("AppShellActions");
    }

    if values.aside {
        names.push("AppShellAside");
    }

    names.push("AppShellContent");

    if has_tab_bar {
        names.push("AppShellTabBar");
    }

    if values.breadcrumb && !values.phone {
        names.push("BreadcrumbItem");
        calls.push_str(
            "\n    .breadcrumb([\n        BreadcrumbItem::new(\"Acme\"),\n\
                \x20       BreadcrumbItem::new(\"Dashboard\"),\n    ])",
        );
    }

    if values.actions {
        names.extend(["ButtonVariant", "IconButton"]);
    }

    names.extend(["IconName", "SidebarItem", "SidebarSection"]);

    if has_tab_bar {
        names.extend(["TabBar", "TabBarItem"]);
    }

    if values.phone {
        calls.push_str("\n    .breakpoint(px(100000.0))");
    }

    calls.push_str(
        "\n    .height(px(320.0))\n    .sections([SidebarSection::new().items([\n\
            \x20       SidebarItem::new(\"dashboard\", \"Dashboard\")\n            .icon(IconName::Home)\n\
            \x20           .active(true),\n\
            \x20       SidebarItem::new(\"orders\", \"Orders\").icon(IconName::Inbox),\n    ])])",
    );

    if values.actions {
        calls.push_str(
            "\n    .child(AppShellActions::new().child(\n\
                \x20       IconButton::new(\"new\", \"New order\", \
                IconName::Add).variant(ButtonVariant::Primary),\n    ))",
        );
    }

    calls.push_str("\n    .child(AppShellContent::new().child(\"Dashboard\"))");

    if values.aside {
        calls.push_str(
            "\n    .child(AppShellAside::new().label(\"Activity\").child(\"Activity\"))",
        );
    }

    if has_tab_bar {
        calls.push_str(
            "\n    .child(AppShellTabBar::new().child(\n        TabBar::new(\"tabs\")\n            .items([\n\
                \x20               TabBarItem::new(\"dashboard\", \"Dashboard\", IconName::Home),\n\
                \x20               TabBarItem::new(\"orders\", \"Orders\", IconName::Inbox),\n            ])\n\
                \x20           .value(\"dashboard\"),\n    ))",
        );
    }

    let imports = playground::use_grid(&names);

    format!("use gpui::px;\n{imports}\n\nAppShell::new(\"app\"){calls}")
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let mut shell = AppShell::new("playground-shell")
            .height(px(320.0))
            .sections([SidebarSection::new().items([
                SidebarItem::new("dashboard", "Dashboard")
                    .icon(IconName::Home)
                    .active(true),
                SidebarItem::new("orders", "Orders").icon(IconName::Inbox),
            ])])
            .child(
                AppShellContent::new().child(div().p(tokens::SPACE_4).child("Dashboard")),
            );

        if values.breadcrumb {
            shell = shell.breadcrumb([
                BreadcrumbItem::new("Acme"),
                BreadcrumbItem::new("Dashboard"),
            ]);
        }

        if values.phone {
            shell = shell.breakpoint(px(100000.0));
        }

        if values.actions {
            shell = shell.child(
                AppShellActions::new().child(
                    IconButton::new("playground-new", "New order", IconName::Add)
                        .variant(ButtonVariant::Primary),
                ),
            );
        }

        if values.aside {
            shell = shell.child(
                AppShellAside::new()
                    .label("Activity")
                    .child(div().p(tokens::SPACE_4).child("Activity")),
            );
        }

        if values.phone && values.tab_bar {
            shell = shell.child(
                AppShellTabBar::new().child(
                    TabBar::new("playground-tabs")
                        .items([
                            TabBarItem::new("dashboard", "Dashboard", IconName::Home),
                            TabBarItem::new("orders", "Orders", IconName::Inbox),
                        ])
                        .value("dashboard"),
                ),
            );
        }

        let props = vec![
            playground::switch(
                "phone",
                values.phone,
                false,
                |view: &mut Self, value| view.values.phone = value,
                cx,
            ),
            playground::switch(
                "tabBar",
                values.tab_bar,
                !values.phone,
                |view: &mut Self, value| view.values.tab_bar = value,
                cx,
            ),
            playground::switch(
                "breadcrumb",
                values.breadcrumb,
                values.phone,
                |view: &mut Self, value| view.values.breadcrumb = value,
                cx,
            ),
            playground::switch(
                "actions",
                values.actions,
                false,
                |view: &mut Self, value| view.values.actions = value,
                cx,
            ),
            playground::switch(
                "aside",
                values.aside,
                false,
                |view: &mut Self, value| view.values.aside = value,
                cx,
            ),
        ];
        let width = if values.phone { px(390.0) } else { px(720.0) };

        playground::frame(
            "app-shell-playground",
            div()
                .w_full()
                .max_w(width)
                .border_1()
                .border_color(cx.theme().colors.line)
                .child(shell),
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
    fn a_tab_bar_is_only_written_in_phone_mode() {
        assert!(!code(&INITIAL).contains("TabBar"));

        let phone = code(&Values {
            phone: true,
            ..INITIAL
        });

        assert!(phone.contains("AppShellTabBar::new()"));
        assert!(phone.contains(".breakpoint(px(100000.0))"));
        assert!(!phone.contains("BreadcrumbItem"));
    }
}
