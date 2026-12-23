use super::still;
use gpui::{AnyView, App, Window, div, prelude::*};
use grid_gpui::tokens;
use grid_gpui::{Breadcrumb, BreadcrumbItem, IconName};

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
