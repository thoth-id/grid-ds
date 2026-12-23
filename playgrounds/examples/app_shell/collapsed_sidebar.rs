use gpui::{IntoElement, prelude::*, px};
use grid_gpui::{
    AppShell, AppShellContent, BreadcrumbItem, IconName, PageHeader, PageHeaderDescription,
    PageHeaderTitle, SidebarItem, SidebarSection,
};

pub fn example() -> impl IntoElement {
    let item = |label: &'static str, icon: IconName| SidebarItem::new(label, label).icon(icon);

    AppShell::new("collapsed-sidebar")
        .height(px(320.0))
        .default_collapsed(true)
        .show_collapse_toggle(true)
        .breadcrumb([
            BreadcrumbItem::new("Acme"),
            BreadcrumbItem::new("Dashboard"),
        ])
        .sections([SidebarSection::new().items([
            item("Dashboard", IconName::Home).active(true),
            item("Orders", IconName::Inbox).badge("12"),
            item("Customers", IconName::Person),
        ])])
        .child(
            AppShellContent::new().child(
                PageHeader::new()
                    .child(PageHeaderTitle::new("Dashboard"))
                    .child(PageHeaderDescription::new(
                        "The button at the bottom opens the sidebar.",
                    )),
            ),
        )
}
