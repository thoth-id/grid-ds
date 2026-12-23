use super::{matrix, still};
use gpui::{
    AnyView, App, AppContext, Context, FontWeight, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{
    ActiveTheme, Align, AppShell, AppShellActions, AppShellContent, AppShellFooter, AppShellHeader,
    BreadcrumbItem, IconName, NotificationCenter, NotificationItem, SidebarItem, SidebarSection, Tone,
    tokens,
};
use std::rc::Rc;

const NOW: i64 = 1_700_049_600;
const DAY: i64 = 86_400;

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "States", view: states },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        items: vec![
            NotificationItem::new("1", "Order #4821 shipped", NOW - 6 * 60)
                .icon(IconName::LocalShipping)
                .body("The package left the distribution center in Campinas and arrives by Thursday."),
            NotificationItem::new("2", "Payment declined", NOW - 42 * 60)
                .icon(IconName::Error)
                .tone(Tone::Danger)
                .body("The card ending 4417 was declined on the December invoice. Update the payment method."),
            NotificationItem::new("3", "New comment from Marina Souza", NOW - 17 * 3_600)
                .icon(IconName::ChatBubble)
                .body("Can we bring the quarterly report forward to Friday?"),
            NotificationItem::new("4", "Invitation accepted", NOW - 3 * DAY)
                .icon(IconName::Group)
                .read(true)
                .body("Rafael Lima joined the Acme Logistics workspace."),
            NotificationItem::new("5", "Report ready", NOW - 9 * DAY)
                .icon(IconName::Description)
                .read(true)
                .body("The November sales report is ready to download."),
        ],
    })
    .into()
}

struct Page {
    items: Vec<NotificationItem>,
}

impl Page {
    fn mark(&mut self, id: &SharedString, read: bool, cx: &mut Context<Self>) {
        for item in &mut self.items {
            if item.id() == id {
                *item = item.clone().read(read);
            }
        }

        cx.notify();
    }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let page = cx.entity();
        let (read, unread, all) = (page.clone(), page.clone(), page);
        let items: Rc<[NotificationItem]> = self.items.clone().into();

        div().border_1().border_color(colors.line).child(
            AppShell::new("shell")
                .height(px(740.0))
                .breadcrumb([
                    BreadcrumbItem::new("Acme").on_click(|_, _, _| {}),
                    BreadcrumbItem::new("Dashboard"),
                ])
                .sections([SidebarSection::new().items([
                    SidebarItem::new("home", "Dashboard").icon(IconName::Home).active(true),
                    SidebarItem::new("orders", "Orders").icon(IconName::Inbox).badge("12"),
                    SidebarItem::new("customers", "Customers").icon(IconName::Person),
                    SidebarItem::new("reports", "Reports").icon(IconName::BarChart),
                ])])
                .child(AppShellHeader::new().child(div().font_weight(FontWeight::SEMIBOLD).child("Acme")))
                .child(AppShellFooter::new().child(div().text_color(colors.ink_muted).child("ana@acme.com.br")))
                .child(
                    AppShellActions::new().child(
                        NotificationCenter::new("notifications")
                            .items(items)
                            .now(NOW)
                            .default_open(true)
                            .close_on_select(false)
                            .on_read(move |id, _, cx| {
                                let id = id.clone();

                                read.update(cx, |page, cx| page.mark(&id, true, cx));
                            })
                            .on_unread(move |id, _, cx| {
                                let id = id.clone();

                                unread.update(cx, |page, cx| page.mark(&id, false, cx));
                            })
                            .on_read_all(move |_, cx| {
                                all.update(cx, |page, cx| {
                                    let ids: Vec<_> = page.items.iter().map(|item| item.id().clone()).collect();

                                    for id in ids {
                                        page.mark(&id, true, cx);
                                    }
                                });
                            }),
                    ),
                )
                .child(
                    AppShellContent::new().child(
                        div()
                            .p(tokens::SPACE_6)
                            .child(div().text_size(px(28.0)).line_height(px(34.0)).font_weight(FontWeight::SEMIBOLD).child("Dashboard"))
                            .child(div().mt(px(4.0)).text_color(colors.ink_muted).child("Sales and orders summary for the week.")),
                    ),
                ),
        )
    }
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let items: Rc<[NotificationItem]> = Rc::from([
                NotificationItem::new("1", "Order #4821 shipped", NOW - 6 * 60)
                    .icon(IconName::LocalShipping)
                    .body("The package arrives by Thursday."),
                NotificationItem::new("2", "Payment declined", NOW - 42 * 60)
                    .icon(IconName::Error)
                    .tone(Tone::Danger)
                    .body("Update the payment method."),
                NotificationItem::new("3", "Report ready", NOW - 9 * DAY)
                    .icon(IconName::Description)
                    .read(true)
                    .body("The November sales report is ready."),
            ]);

            matrix(&["default", "empty", "loading"], &["end", "start"], cx, |row, column| {
                let center = NotificationCenter::new(("center", row * 3 + column))
                    .align(if row == 0 { Align::End } else { Align::Start })
                    .now(NOW)
                    .loading(column == 2);

                if column == 0 { center.items(items.clone()) } else { center }.into_any_element()
            })
        },
        cx,
    )
}
