use gpui::{App, IntoElement, RenderOnce, Window, div, prelude::*, px};
use grid_gpui::{
    ActiveTheme, AppShell, AppShellContent, IconName, SidebarItem, SidebarSection, tokens,
};

#[derive(IntoElement)]
struct MenuOnAPhone;

impl RenderOnce for MenuOnAPhone {
    fn render(self, _window: &mut Window, cx: &mut App) -> impl IntoElement {
        let item = |label: &'static str, icon: IconName| SidebarItem::new(label, label).icon(icon);
        // A real app keeps the default breakpoint. This one shows phone mode in any window.
        let shell = AppShell::new("menu-on-a-phone")
            .breakpoint(px(100000.0))
            .height(px(240.0))
            .menu_title("Acme")
            .sections([SidebarSection::new().items([
                item("Dashboard", IconName::Home).active(true),
                item("Orders", IconName::Inbox),
            ])])
            .child(
                AppShellContent::new().child(
                    div()
                        .p(tokens::SPACE_4)
                        .child("The menu button opens the sidebar."),
                ),
            );

        div()
            .w_full()
            .max_w(px(390.0))
            .border_1()
            .border_color(cx.theme().colors.line)
            .child(shell)
    }
}

pub fn example() -> impl IntoElement {
    MenuOnAPhone
}
