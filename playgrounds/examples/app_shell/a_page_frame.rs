use gpui::{
    AnyView, App, AppContext, Context, FontWeight, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{
    ActiveTheme, AppShell, AppShellActions, AppShellContent, AppShellHeader, BreadcrumbItem, Button,
    ButtonVariant, IconName, PageHeader, PageHeaderDescription, PageHeaderTitle, SidebarItem,
    SidebarSection,
};

struct APageFrame {
    page: &'static str,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| APageFrame { page: "Dashboard" }).into()
}

impl Render for APageFrame {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let items = [
            ("Dashboard", IconName::Home),
            ("Orders", IconName::Inbox),
            ("Customers", IconName::Person),
        ]
        .map(|(label, icon)| {
            let view = view.clone();

            SidebarItem::new(label, label)
                .icon(icon)
                .active(label == self.page)
                .on_click(move |_, _, cx| {
                    view.update(cx, |page, cx| {
                        page.page = label;
                        cx.notify();
                    })
                })
        });
        let shell = AppShell::new("a-page-frame")
            .height(px(360.0))
            .breadcrumb([
                BreadcrumbItem::new("Acme"),
                BreadcrumbItem::new(self.page),
            ])
            .sections([SidebarSection::new().items(items)])
            .child(AppShellHeader::new().child(div().font_weight(FontWeight::SEMIBOLD).child("Acme")))
            .child(
                AppShellActions::new().child(
                    Button::new("new-order", "New order")
                        .variant(ButtonVariant::Primary)
                        .icon(IconName::Add),
                ),
            )
            .child(
                AppShellContent::new().child(
                    PageHeader::new()
                        .child(PageHeaderTitle::new(self.page))
                        .child(PageHeaderDescription::new("Only this area scrolls.")),
                ),
            );

        div()
            .w_full()
            .border_1()
            .border_color(cx.theme().colors.line)
            .child(shell)
    }
}
