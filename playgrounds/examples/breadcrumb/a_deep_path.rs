use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Breadcrumb, BreadcrumbItem};

pub fn example() -> impl IntoElement {
    let link = |label: &'static str| BreadcrumbItem::new(label).on_click(|_, _, _| {});

    div().w_full().max_w(px(280.0)).child(
        Breadcrumb::new("location")
            .label("Location")
            .item(link("Acme Ltda."))
            .item(link("Projects"))
            .item(link("Website redesign"))
            .item(link("Deliverables"))
            .item(BreadcrumbItem::new("Home page mockup")),
    )
}
