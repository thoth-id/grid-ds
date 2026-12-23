use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{Badge, Breadcrumb, BreadcrumbItem, PageHeader, PageHeaderTitle, Tone};

pub fn example() -> impl IntoElement {
    let breadcrumb = Breadcrumb::new("order-path")
        .item(BreadcrumbItem::new("Orders").on_click(|_, _, _| {}))
        .item(BreadcrumbItem::new("December").on_click(|_, _, _| {}))
        .item(BreadcrumbItem::new("Order 1042"));

    div().w_full().child(
        PageHeader::new()
            .breadcrumb(breadcrumb)
            .child(PageHeaderTitle::new("Order 1042"))
            .actions(Badge::new("Paid").tone(Tone::Success)),
    )
}
