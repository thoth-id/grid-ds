use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{NavigationItem, NavigationLink, NavigationMenu};

const LINKS: [&str; 6] = [
    "Orders",
    "Customers",
    "Products",
    "Payments",
    "Reports",
    "Settings",
];

pub fn example() -> impl IntoElement {
    let links = LINKS.map(|label| {
        NavigationLink::new(label)
            .active(label == "Orders")
            .on_select(|_, _| {
                // Open the page here.
            })
    });
    let menu = NavigationMenu::new("all-pages")
        .label("All pages")
        .items([NavigationItem::new("All pages").columns(2).links(links)]);

    div().w(px(500.0)).h(px(220.0)).child(menu)
}
