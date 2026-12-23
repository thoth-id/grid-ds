use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{IconName, Sidebar, SidebarItem, SidebarSection};

pub fn example() -> impl IntoElement {
    let item = |label: &'static str, icon: IconName, keys: &'static str| {
        SidebarItem::new(label, label).icon(icon).shortcut(keys)
    };

    div().h(px(240.0)).child(Sidebar::new("shortcuts").section(
        SidebarSection::new().items([
            item("Dashboard", IconName::Home, "G D").active(true),
            item("Orders", IconName::Inbox, "G O"),
            item("Customers", IconName::Person, "G C"),
        ]),
    ))
}
