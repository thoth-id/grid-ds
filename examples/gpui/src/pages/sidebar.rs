use super::command::Sequence;
use gpui::{
    AnyView, App, AppContext, Context, FocusHandle, FontWeight, IntoElement, KeyDownEvent, Render,
    SharedString, Window, div, prelude::*, px,
};
use grid_gpui::{
    ActiveTheme, IconName, Sidebar, SidebarFooter, SidebarHeader, SidebarItem, SidebarSection,
    StyledExt, ignores_shortcut, tokens,
};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page {
        active: "dashboard".into(),
        focus: cx.focus_handle(),
        keys: Sequence::default(),
    })
    .into()
}

const SHORTCUTS: [(&str, &str); 3] = [("G D", "dashboard"), ("G I", "inbox"), ("G P", "projects")];

struct Page {
    active: SharedString,
    focus: FocusHandle,
    keys: Sequence,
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
    fn render(&mut self, window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        // Grid does not bind keys: the page takes focus when nothing has it and opens the item of a
        // typed shortcut, unless focus is outside the page (such as the search field).
        if window.focused(cx).is_none() {
            self.focus.focus(window, cx);
        }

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
            .track_focus(&self.focus)
            .on_key_down(cx.listener(|page, event: &KeyDownEvent, window, cx| {
                let stroke = &event.keystroke;

                if !page.focus.contains_focused(window, cx) || stroke.modifiers.shift || ignores_shortcut(event, window) {
                    return;
                }

                let shortcuts: Vec<&str> = SHORTCUTS.iter().map(|(shortcut, _)| *shortcut).collect();

                if let Some(shortcut) = page.keys.press(&stroke.key, &shortcuts) {
                    if let Some((_, id)) = SHORTCUTS.iter().find(|(found, _)| *found == shortcut) {
                        page.active = (*id).into();
                        cx.notify();
                    }
                }
            }))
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
