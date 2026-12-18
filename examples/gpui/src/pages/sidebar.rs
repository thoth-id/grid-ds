use gpui::{
    AnyView, App, AppContext, Context, FontWeight, IntoElement, Render, SharedString, Window, div,
    prelude::*,
    px,
};
use grid_gpui::{
    ActiveTheme, IconName, Sidebar, SidebarFooter, SidebarHeader, SidebarItem, SidebarSection,
    StyledExt, tokens,
};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        active: "dashboard".into(),
    })
    .into()
}

struct Page {
    active: SharedString,
}

impl Page {
    fn item(
        &self,
        id: &'static str,
        label: &'static str,
        icon: IconName,
        cx: &mut Context<Self>,
    ) -> SidebarItem {
        SidebarItem::new(id, label)
            .icon(icon)
            .active(self.active == id)
            .on_click(cx.listener(move |page, _, _, cx| {
                page.active = id.into();
                cx.notify();
            }))
    }
}

impl Page {
    fn active_title(&self) -> SharedString {
        let mut title = self.active.to_string();

        title[..1].make_ascii_uppercase();
        title.into()
    }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let sidebar = Sidebar::new("sidebar")
            .section(SidebarSection::new().items([
                self.item("dashboard", "Dashboard", IconName::Home, cx).shortcut("G D"),
                self.item("inbox", "Inbox", IconName::Inbox, cx).badge("4").shortcut("G I"),
                self.item("projects", "Projects", IconName::Folder, cx).shortcut("G P"),
                self.item("reports", "Reports", IconName::BarChart, cx),
            ]))
            .section(SidebarSection::new().label("Workspace").items([
                self.item("settings", "Settings", IconName::Tune, cx),
                self.item("members", "Members", IconName::Person, cx),
            ]))
            .child(SidebarHeader::new().child(div().font_weight(FontWeight::SEMIBOLD).child("Acme")))
            .child(
                SidebarFooter::new()
                    .child(div().text_color(colors.ink_muted).child("ana@acme.com")),
            );

        div()
            .flex()
            .h(px(422.0))
            .border_1()
            .border_color(colors.line)
            .child(sidebar)
            .child(
                div()
                    .flex_1()
                    .p(tokens::SPACE_6)
                    .text_style(tokens::TEXT_H2)
                    .child(self.active_title()),
            )
    }
}
