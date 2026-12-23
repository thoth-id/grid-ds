use gpui::{
    AnyView, App, AppContext, Context, Entity, FontWeight, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{
    ActiveTheme, AppShell, AppShellActions, AppShellAside, AppShellContent, AppShellFooter,
    AppShellHeader, AppShellSearch, AppShellTabBar, BreadcrumbItem, Button, ButtonVariant, Card,
    CardContent, IconName, InputSearch, InputState, SidebarItem, SidebarSection, TabBar, TabBarItem, StyledExt, tokens,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Layouts", view: layouts },
];

fn layouts(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(
        |_, cx| {
            let line = cx.theme().colors.line;

            super::matrix(&["preview"], &["desktop", "with aside"], cx, |layout, _| {
                div()
                    .w(px(900.0))
                    .border_1()
                    .border_color(line)
                    .child(shell(layout, layout == 1))
                    .into_any_element()
            })
        },
        cx,
    )
}

fn shell(index: usize, aside: bool) -> AppShell {
    let item = |label: &'static str, icon: IconName| {
        SidebarItem::new(label.to_lowercase(), label)
            .icon(icon)
            .active(label == "Dashboard")
    };
    let shell = AppShell::new(("layouts", index))
        .height(px(280.0))
        .aside_breakpoint(px(700.0))
        .sections([SidebarSection::new().items([
            item("Dashboard", IconName::Home),
            item("Orders", IconName::Inbox),
            item("Customers", IconName::Person),
        ])])
        .breadcrumb([
            BreadcrumbItem::new("Acme").on_click(|_, _, _| {}),
            BreadcrumbItem::new("Dashboard"),
        ])
        .child(AppShellHeader::new().child(div().font_weight(FontWeight::SEMIBOLD).child("Acme")))
        .child(
            AppShellActions::new().child(
                Button::new("new-order", "New order")
                    .variant(ButtonVariant::Primary)
                    .icon(IconName::Add),
            ),
        )
        .child(
            AppShellContent::new().child(
                div()
                    .p(tokens::SPACE_6)
                    .child(div().text_style(tokens::TEXT_H1).child("Dashboard"))
                    .child(
                        div()
                            .mt(tokens::SPACE_1)
                            .child("Content scrolls here while the sidebar and top bar stay put."),
                    ),
            ),
        );

    if aside {
        shell.child(
            AppShellAside::new().label("Activity").child(
                div()
                    .flex()
                    .flex_col()
                    .gap(tokens::SPACE_6)
                    .p(tokens::SPACE_6)
                    .child(div().text_style(tokens::TEXT_H3).child("Activity"))
                    .child(Card::new().child(CardContent::new().child("12 orders waiting for approval"))),
            ),
        )
    } else {
        shell
    }
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page {
        active: "Dashboard".into(),
        search: cx.new(|cx| InputState::new(window, cx)),
        tab: "home".into(),
    })
    .into()
}

struct Page {
    search: Entity<InputState>,
    active: SharedString,
    tab: SharedString,
}

impl Page {
    /// Selecting an item shows its name in the breadcrumb and the heading, as a page change would.
    fn item(&self, label: &'static str, icon: IconName, cx: &mut Context<Self>) -> SidebarItem {
        SidebarItem::new(label.to_lowercase(), label)
            .icon(icon)
            .active(self.active == label)
            .on_click(cx.listener(move |page, _, _, cx| {
                page.active = label.into();
                cx.notify();
            }))
    }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let tab_bar = TabBar::new("tabs")
            .items([
                TabBarItem::new("home", "Home", IconName::Home),
                TabBarItem::new("orders", "Orders", IconName::Inbox),
                TabBarItem::new("reports", "Reports", IconName::BarChart),
                TabBarItem::new("settings", "Settings", IconName::Tune),
            ])
            .value(self.tab.clone())
            .on_value_change(cx.listener(|page, value: &SharedString, _, cx| {
                page.tab = value.clone();
                cx.notify();
            }));
        let note = |text: &'static str| {
            Card::new().child(CardContent::new().child(div().child(text)))
        };

        div().border_1().border_color(colors.line).child(
            AppShell::new("shell")
                .height(px(420.0))
                .aside_breakpoint(px(700.0))
                .sections([
                    SidebarSection::new().items([
                        self.item("Dashboard", IconName::Home, cx),
                        self.item("Orders", IconName::Inbox, cx).badge("12"),
                        self.item("Customers", IconName::Person, cx),
                        self.item("Reports", IconName::BarChart, cx),
                    ]),
                    SidebarSection::new()
                        .label("Workspace")
                        .item(self.item("Settings", IconName::Tune, cx)),
                ])
                .breadcrumb([
                    BreadcrumbItem::new("Acme").on_click(|_, _, _| {}),
                    BreadcrumbItem::new(self.active.clone()),
                ])
                .child(AppShellHeader::new().child(div().font_weight(FontWeight::SEMIBOLD).child("Acme")))
                .child(
                    AppShellFooter::new()
                        .child(div().text_color(colors.ink_muted).child("ana@acme.com.br")),
                )
                .child(
                    AppShellSearch::new()
                        .child(InputSearch::new("search", &self.search).placeholder("Search orders")),
                )
                .child(
                    AppShellActions::new().child(
                        Button::new("new-order", "New order")
                            .variant(ButtonVariant::Primary)
                            .icon(IconName::Add),
                    ),
                )
                .child(
                    AppShellContent::new().child(
                        div()
                            .p(tokens::SPACE_6)
                            .child(div().text_style(tokens::TEXT_H1).child(self.active.clone()))
                            .child(
                                div()
                                    .mt(tokens::SPACE_1)
                                    .text_color(colors.ink_muted)
                                    .child("Content scrolls here while the sidebar and top bar stay put."),
                            ),
                    ),
                )
                .child(
                    AppShellAside::new().label("Activity").child(
                        div()
                            .flex()
                            .flex_col()
                            .gap(tokens::SPACE_6)
                            .p(tokens::SPACE_6)
                            .child(div().text_style(tokens::TEXT_H3).child("Activity"))
                            .child(note("12 orders waiting for approval"))
                            .child(note("Ana changed the price list")),
                    ),
                )
                .child(AppShellTabBar::new().child(tab_bar)),
        )
    }
}
