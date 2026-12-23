use super::{block, column, still};
use gpui::{AnyView, App, Window, div, prelude::*};
use grid_gpui::{Breadcrumb, BreadcrumbItem, IconName, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Depth", view: depth },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            div().flex().flex_col().gap(tokens::SPACE_4).child(
                Breadcrumb::new("path")
                    .item(BreadcrumbItem::new("Projects").on_click(|_, _, _| {}))
                    .item(BreadcrumbItem::new("Q4 report").on_click(|_, _, _| {}))
                    .item(BreadcrumbItem::new("Settings")),
            )
            .child(
                Breadcrumb::new("icons")
                    .label("With icons")
                    .item(BreadcrumbItem::new("Home").icon(IconName::Home).on_click(|_, _, _| {}))
                    .item(BreadcrumbItem::new("Accounts").icon(IconName::AccountBalanceWallet)),
            )
        },
        cx,
    )
}

fn link(label: &'static str) -> BreadcrumbItem {
    BreadcrumbItem::new(label).on_click(|_, _, _| {})
}

fn depth(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            column()
                .gap(tokens::SPACE_6)
                .child(block(
                    "Two levels",
                    Breadcrumb::new("two")
                        .item(link("Projects"))
                        .item(BreadcrumbItem::new("Settings")),
                    cx,
                ))
                .child(block(
                    "Three levels",
                    Breadcrumb::new("three")
                        .item(link("Projects"))
                        .item(link("Q4 report"))
                        .item(BreadcrumbItem::new("Settings")),
                    cx,
                ))
                .child(block(
                    "Five levels",
                    Breadcrumb::new("five")
                        .item(link("Home"))
                        .item(link("Projects"))
                        .item(link("Q4 report"))
                        .item(link("Invoices"))
                        .item(BreadcrumbItem::new("Invoice 4821")),
                    cx,
                ))
        },
        cx,
    )
}
