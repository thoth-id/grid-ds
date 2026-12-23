use gpui::{
    AnyView, App, AppContext, Context, FontWeight, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{IconName, Sidebar, SidebarFooter, SidebarHeader, SidebarItem, SidebarSection};

struct HeaderAndFooter {
    page: &'static str,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| HeaderAndFooter { page: "Dashboard" }).into()
}

impl Render for HeaderAndFooter {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let items = [
            ("Dashboard", IconName::Home),
            ("Orders", IconName::Inbox),
            ("Customers", IconName::Person),
            ("Settings", IconName::Settings),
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

        div().h(px(320.0)).child(
            Sidebar::new("header-and-footer")
                .section(SidebarSection::new().items(items))
                .child(
                    SidebarHeader::new()
                        .child(div().font_weight(FontWeight::SEMIBOLD).child("Acme Ltda.")),
                )
                .child(SidebarFooter::new().child("Maria Souza")),
        )
    }
}
