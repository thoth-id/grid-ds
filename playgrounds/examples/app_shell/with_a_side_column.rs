use gpui::{App, IntoElement, RenderOnce, Window, div, prelude::*, px};
use grid_gpui::{
    ActiveTheme, AppShell, AppShellAside, AppShellContent, BreadcrumbItem, IconName, SidebarItem,
    SidebarSection, tokens,
};

#[derive(IntoElement)]
struct WithASideColumn;

impl RenderOnce for WithASideColumn {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let item = |label: &'static str, icon: IconName| SidebarItem::new(label, label).icon(icon);
        let shell = AppShell::new("side-column")
            .height(px(320.0))
            .breadcrumb([
                BreadcrumbItem::new("Orders"),
                BreadcrumbItem::new("Order 1042"),
            ])
            .sections([SidebarSection::new().items([
                item("Orders", IconName::Inbox).active(true),
                item("Customers", IconName::Person),
            ])])
            .child(
                AppShellContent::new().child(
                    div()
                        .p(tokens::SPACE_6)
                        .child("Order 1042 was paid with Pix."),
                ),
            )
            .child(
                AppShellAside::new().label("Activity").child(
                    div()
                        .p(tokens::SPACE_6)
                        .child("Maria Souza added a note."),
                ),
            );

        div()
            .w_full()
            .border_1()
            .border_color(cx.theme().colors.line)
            .child(shell)
    }
}

pub fn example() -> impl IntoElement {
    WithASideColumn
}
