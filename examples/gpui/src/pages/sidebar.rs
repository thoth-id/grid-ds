use super::example_shortcuts::SIDEBAR;
use super::{block, row, still};
use gpui::{
    AnyView, App, AppContext, Context, Div, FocusHandle, FontWeight, IntoElement, Render,
    SharedString, Window, div, prelude::*, px,
};
use grid_gpui::{
    ActiveTheme, IconName, IconSource, Sidebar, SidebarFooter, SidebarHeader, SidebarItem, SidebarSection,
    ShortcutsExt, StyledExt, tokens,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Layouts", view: layouts },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page {
        active: "dashboard".into(),
        focus: cx.focus_handle(),
    })
    .into()
}

struct Page {
    active: SharedString,
    focus: FocusHandle,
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
        // The page takes focus when nothing has it. Its shortcuts come from the catalog in
        // `example_shortcuts.rs` and run only while focus is inside the page.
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

        let open = |id: &'static str| {
            let page = cx.entity();

            move |_: &mut Window, cx: &mut App| {
                page.update(cx, |page, cx| {
                    page.active = id.into();
                    cx.notify();
                })
            }
        };

        let rail = Sidebar::new("rail")
            .label("Rail")
            .default_collapsed(true)
            .show_collapse_toggle(true)
            .section(SidebarSection::new().items([
                SidebarItem::new("rail-home", "Home").icon(IconName::Home).active(true),
                SidebarItem::new("rail-inbox", "Inbox").icon(IconName::Inbox).badge("12"),
            ]))
            .section(SidebarSection::new().label("Workspace").items([
                SidebarItem::new("rail-bank", "Bank").icon(IconSource::node(|_| {
                    div().font_family(tokens::FONT_MONO).text_size(px(11.0)).child("R$")
                })),
                SidebarItem::new("rail-members", "Members"),
            ]))
            .child(SidebarHeader::new().child(div().font_weight(FontWeight::SEMIBOLD).child("A")));
        let demo = div()
            .key_context(SIDEBAR)
            .track_focus(&self.focus)
            .on_shortcut("sidebar.dashboard", open("dashboard"))
            .on_shortcut("sidebar.inbox", open("inbox"))
            .on_shortcut("sidebar.projects", open("projects"))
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
            );

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .child(demo)
            .child(
                div()
                    .flex()
                    .h(px(362.0))
                    .border_1()
                    .border_color(colors.line)
                    .child(rail),
            )
    }
}

fn frame(child: impl IntoElement, cx: &App) -> Div {
    div()
        .flex()
        .w(px(242.0))
        .h(px(420.0))
        .border_1()
        .border_color(cx.theme().colors.line)
        .overflow_hidden()
        .child(child)
}

fn main_section(prefix: &'static str) -> SidebarSection {
    let id = |index: usize| (prefix, index);

    SidebarSection::new().items([
        SidebarItem::new(id(0), "Dashboard")
            .icon(IconName::Home)
            .active(true)
            .shortcut("G D"),
        SidebarItem::new(id(1), "Inbox")
            .icon(IconName::Inbox)
            .badge("4")
            .shortcut("G I"),
        SidebarItem::new(id(2), "Projects")
            .icon(IconName::Folder)
            .shortcut("G P"),
        SidebarItem::new(id(3), "Reports").icon(IconName::BarChart),
    ])
}

fn workspace_section(prefix: &'static str, label: Option<&'static str>) -> SidebarSection {
    let id = |index: usize| (prefix, index);
    let section = SidebarSection::new().items([
        SidebarItem::new(id(4), "Settings").icon(IconName::Tune),
        SidebarItem::new(id(5), "Members").icon(IconName::Person),
    ]);

    match label {
        Some(label) => section.label(label),
        None => section,
    }
}

fn layouts(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let muted = cx.theme().colors.ink_muted;

            row()
                .items_start()
                .child(block(
                    "Header and footer",
                    frame(
                        Sidebar::new("full")
                            .label("Full")
                            .section(main_section("full"))
                            .section(workspace_section("full", Some("Workspace")))
                            .child(
                                SidebarHeader::new()
                                    .child(div().font_weight(FontWeight::SEMIBOLD).child("Acme")),
                            )
                            .child(
                                SidebarFooter::new()
                                    .child(div().text_color(muted).child("ana@acme.com")),
                            ),
                        cx,
                    ),
                    cx,
                ))
                .child(block(
                    "Sections only",
                    frame(
                        Sidebar::new("sections")
                            .label("Sections")
                            .section(main_section("sections"))
                            .section(workspace_section("sections", None)),
                        cx,
                    ),
                    cx,
                ))
                .child(block(
                    "Single section",
                    frame(
                        Sidebar::new("single")
                            .label("Single")
                            .section(workspace_section("single", None)),
                        cx,
                    ),
                    cx,
                ))
        },
        cx,
    )
}
