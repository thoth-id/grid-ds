use super::column;
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*, px,
};
use grid_gpui::{
    ActiveTheme, Breadcrumb, BreadcrumbItem, Button, ButtonVariant, IconName, PageHeader,
    PageHeaderDescription, PageHeaderTitle, TabItem, Tabs, tokens,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Layouts", view: layouts },
];

struct Layouts {
    tab: SharedString,
}

fn layouts(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Layouts {
        tab: "general".into(),
    })
    .into()
}

impl Render for Layouts {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let tab = self.tab.clone();
        let line = cx.theme().colors.line;

        super::matrix(
            &["preview"],
            &["title", "description", "actions", "breadcrumb", "tabs"],
            cx,
            move |layout, _| {
                let page = page.clone();
                let description = "1.248 customers across 3 workspaces.";
                let workspace = "Name, members and billing for Acme Ltda.";
                let header = match layout {
                    0 => PageHeader::new().child(PageHeaderTitle::new("Customers")),
                    1 => PageHeader::new()
                        .child(PageHeaderTitle::new("Customers"))
                        .child(PageHeaderDescription::new(description)),
                    2 => PageHeader::new()
                        .child(PageHeaderTitle::new("Customers"))
                        .child(PageHeaderDescription::new(description))
                        .actions(Button::new("export", "Export").icon(IconName::Download)),
                    3 => PageHeader::new()
                        .breadcrumb(
                            Breadcrumb::new("crumbs")
                                .item(BreadcrumbItem::new("Settings").on_click(|_, _, _| {}))
                                .item(BreadcrumbItem::new("Workspace")),
                        )
                        .child(PageHeaderTitle::new("Workspace"))
                        .child(PageHeaderDescription::new(workspace)),
                    _ => PageHeader::new()
                        .tabs(
                            Tabs::new("sections")
                                .label("Workspace sections")
                                .items([
                                    TabItem::new("general", "General"),
                                    TabItem::new("members", "Members").count(8),
                                    TabItem::new("billing", "Billing"),
                                ])
                                .value(tab.clone())
                                .on_value_change(move |value, _, cx| {
                                    page.update(cx, |page, cx| {
                                        page.tab = value.clone();
                                        cx.notify();
                                    })
                                }),
                        )
                        .child(PageHeaderTitle::new("Workspace"))
                        .child(PageHeaderDescription::new(workspace)),
                };

                div()
                    .w(px(560.0))
                    .border_1()
                    .border_b_0()
                    .border_color(line)
                    .child(header)
                    .into_any_element()
            },
        )
    }
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        tab: "general".into(),
    })
    .into()
}

struct Page {
    tab: SharedString,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let framed = |header: PageHeader| {
            div()
                .border_1()
                .border_b_0()
                .border_color(cx.theme().colors.line)
                .child(header)
        };

        column()
            .gap(tokens::SPACE_6)
            .child(framed(
                PageHeader::new()
                    .child(PageHeaderTitle::new("Customers"))
                    .child(PageHeaderDescription::new("1.248 customers across 3 workspaces."))
                    .actions(
                        div()
                            .flex()
                            .gap(tokens::SPACE_2)
                            .child(Button::new("export", "Export").icon(IconName::Download))
                            .child(
                                Button::new("add", "Add customer")
                                    .variant(ButtonVariant::Primary)
                                    .icon(IconName::Add),
                            ),
                    ),
            ))
            .child(framed(
                PageHeader::new()
                    .breadcrumb(
                        Breadcrumb::new("crumbs")
                            .item(BreadcrumbItem::new("Settings").on_click(|_, _, _| {}))
                            .item(BreadcrumbItem::new("Workspace")),
                    )
                    .tabs(
                        Tabs::new("sections")
                            .label("Workspace sections")
                            .items([
                                TabItem::new("general", "General"),
                                TabItem::new("members", "Members").count(8),
                                TabItem::new("billing", "Billing"),
                            ])
                            .value(self.tab.clone())
                            .on_value_change(move |value, _, cx| {
                                page.update(cx, |page, cx| {
                                    page.tab = value.clone();
                                    cx.notify();
                                })
                            }),
                    )
                    .child(PageHeaderTitle::new("Workspace"))
                    .child(PageHeaderDescription::new("Name, members and billing for Acme Ltda."))
                    .actions(Button::new("save", "Save changes").variant(ButtonVariant::Primary)),
            ))
    }
}
