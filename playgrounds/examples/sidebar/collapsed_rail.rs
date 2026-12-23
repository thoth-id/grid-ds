use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{IconName, Sidebar, SidebarItem, SidebarSection};

pub fn example() -> impl IntoElement {
    let item = |label: &'static str, icon: IconName| SidebarItem::new(label, label).icon(icon);

    div().h(px(320.0)).child(
        Sidebar::new("collapsed-rail")
            .label("Acme")
            .default_collapsed(true)
            .show_collapse_toggle(true)
            .sections([
                SidebarSection::new().items([
                    item("Dashboard", IconName::Home).active(true),
                    item("Orders", IconName::Inbox).badge("12"),
                ]),
                SidebarSection::new()
                    .label("Workspace")
                    .item(item("Members", IconName::Person)),
            ]),
    )
}
