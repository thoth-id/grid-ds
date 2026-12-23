use super::{caption, column, row_block, size, stack, still};
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{ActiveTheme, IconName, Size, TileItem, TilePicker};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Types", view: types },
    super::Tab { label: "Sizes", view: sizes },
];

fn types(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            stack()
                .child(row_block(
                    "Single",
                    div().w(px(560.0)).child(
                        TilePicker::new("plan")
                            .label("Plan")
                            .columns(3)
                            .items([
                                TileItem::new("solo", "Solo").description("1 seat").icon(IconName::Person),
                                TileItem::new("team", "Team").description("10 seats").icon(IconName::Group),
                                TileItem::new("org", "Organization")
                                    .description("Unlimited")
                                    .icon(IconName::Public)
                                    .disabled(true),
                            ])
                            .value(["team"]),
                    ),
                    cx,
                ))
                .child(row_block(
                    "Multiple",
                    div().w(px(560.0)).child(
                        TilePicker::new("sources")
                            .label("Sources")
                            .multiple(true)
                            .columns(3)
                            .aspect(3.0)
                            .items([
                                TileItem::new("chrome", "Chrome").description("Browser").icon(IconName::Web),
                                TileItem::new("code", "Code").description("Editor").icon(IconName::Code),
                                TileItem::new("terminal", "Terminal").description("Shell").icon(IconName::Terminal),
                            ])
                            .value(["chrome"]),
                    ),
                    cx,
                ))
        },
        cx,
    )
}

fn sizes(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let icons = [
                ("home", IconName::Home),
                ("folder", IconName::Folder),
                ("mic", IconName::Mic),
                ("search", IconName::Search),
            ];

            ["sm", "md", "lg"].iter().enumerate().fold(stack(), |stack, (index, text)| {
                stack.child(row_block(
                    text,
                    div().w(px(480.0)).child(
                        TilePicker::new(("icon", index))
                            .label(format!("Icon {text}"))
                            .size(size(index))
                            .columns(4)
                            .items(icons.map(|(name, icon)| TileItem::new(name, name).icon(icon)))
                            .value(["mic"]),
                    ),
                    cx,
                ))
            })
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        window: vec!["code".into()],
        sources: vec!["chrome".into()],
        icon: vec!["mic".into()],
    })
    .into()
}

struct Page {
    window: Vec<SharedString>,
    sources: Vec<SharedString>,
    icon: Vec<SharedString>,
}

/// Returns a tiny window drawing: a title bar and `lines` of text.
fn window_preview(lines: usize, cx: &App) -> impl IntoElement {
    let colors = &cx.theme().colors;

    div()
        .flex()
        .flex_col()
        .size_full()
        .bg(colors.bg)
        .child(
            div()
                .h(px(9.0))
                .border_b_1()
                .border_color(colors.line_strong)
                .bg(colors.surface_pressed),
        )
        .children((0..lines).map(|line| {
            div()
                .m(px(6.0))
                .h(px(6.0))
                .w(gpui::relative((80.0 - line as f32 * 18.0) / 100.0))
                .bg(colors.line)
        }))
}

const ICONS: [(&str, IconName); 24] = [
    ("home", IconName::Home),
    ("folder", IconName::Folder),
    ("mic", IconName::Mic),
    ("headphones", IconName::Headphones),
    ("music_note", IconName::MusicNote),
    ("graphic_eq", IconName::GraphicEq),
    ("videocam", IconName::Videocam),
    ("speaker", IconName::Speaker),
    ("volume_up", IconName::VolumeUp),
    ("notifications", IconName::Notifications),
    ("favorite", IconName::Favorite),
    ("search", IconName::Search),
    ("email", IconName::Email),
    ("call", IconName::Call),
    ("chat_bubble", IconName::ChatBubble),
    ("calendar_today", IconName::CalendarToday),
    ("key", IconName::Key),
    ("lock", IconName::Lock),
    ("public", IconName::Public),
    ("code", IconName::Code),
    ("radio", IconName::Radio),
    ("sensors", IconName::Sensors),
    ("star", IconName::Star),
    ("bolt", IconName::Bolt),
];

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let (sources, icon) = (page.clone(), page.clone());

        column()
            .w(px(868.0))
            .gap(px(24.0))
            .child(
                div().child(caption("Window picker (radio)", cx)).child(
                TilePicker::new("window")
                    .label("Window to share")
                    .columns(4)
                    .items([
                        TileItem::new("chrome", "Chrome")
                            .description("Grid docs")
                            .preview(window_preview(4, cx)),
                        TileItem::new("code", "Code")
                            .description("controls.js")
                            .preview(window_preview(3, cx)),
                        TileItem::new("terminal", "Terminal")
                            .description("zsh, 80x24")
                            .preview(window_preview(2, cx)),
                        TileItem::new("finder", "Finder")
                            .description("Downloads")
                            .preview(window_preview(5, cx))
                            .disabled(true),
                    ])
                    .value(self.window.clone())
                    .on_value_change(move |value, _, cx| {
                        page.update(cx, |page, cx| {
                            page.window = value.to_vec();
                            cx.notify();
                        })
                    }),
                ),
            )
            .child(
                div().child(caption("Sources (checkbox, with icons)", cx)).child(
                TilePicker::new("sources")
                    .label("Sources")
                    .multiple(true)
                    .aspect(3.0)
                    .items([
                        TileItem::new("chrome", "Chrome")
                            .description("Browser")
                            .icon(IconName::Web),
                        TileItem::new("code", "Code")
                            .description("Editor")
                            .icon(IconName::Code),
                        TileItem::new("terminal", "Terminal")
                            .description("Shell")
                            .icon(IconName::Terminal),
                    ])
                    .value(self.sources.clone())
                    .on_value_change(move |value, _, cx| {
                        sources.update(cx, |page, cx| {
                            page.sources = value.to_vec();
                            cx.notify();
                        })
                    }),
                ),
            )
            .child(
                div().w(px(420.0)).child(caption("Icon picker (size sm)", cx)).child(
                    TilePicker::new("icon")
                        .label("Icon")
                        .size(Size::Sm)
                        .columns(8)
                        .items(ICONS.map(|(name, icon)| {
                            TileItem::new(name, name.replace('_', " ")).icon(icon)
                        }))
                        .value(self.icon.clone())
                        .on_value_change(move |value, _, cx| {
                            icon.update(cx, |page, cx| {
                                page.icon = value.to_vec();
                                cx.notify();
                            })
                        }),
                ),
            )
    }
}
