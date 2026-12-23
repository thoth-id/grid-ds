use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{IconName, Sidebar, SidebarItem, SidebarSection};

pub fn example() -> impl IntoElement {
    let item = |label: &'static str, icon: IconName| SidebarItem::new(label, label).icon(icon);

    div().h(px(320.0)).child(
        Sidebar::new("sections-and-counts").label("Acme").sections([
            SidebarSection::new().label("Work").items([
                item("Orders", IconName::Inbox).badge("12").active(true),
                item("Messages", IconName::Mail).badge("3"),
            ]),
            SidebarSection::new().label("Workspace").items([
                item("Members", IconName::Person),
                item("Files", IconName::Folder),
            ]),
        ]),
    )
}
