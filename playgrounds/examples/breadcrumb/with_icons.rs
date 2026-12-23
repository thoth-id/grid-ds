use gpui::IntoElement;
use grid_gpui::{Breadcrumb, BreadcrumbItem, IconName};

pub fn example() -> impl IntoElement {
    Breadcrumb::new("with-icons")
        .label("Location")
        .item(
            BreadcrumbItem::new("Home")
                .icon(IconName::Home)
                .on_click(|_, _, _| {}),
        )
        .item(BreadcrumbItem::new("Accounts").icon(IconName::AccountBalanceWallet))
}
