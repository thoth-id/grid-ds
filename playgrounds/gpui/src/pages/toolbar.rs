use super::{column, row_block, stack, still};
use gpui::{
    AnyView, App, AppContext, Axis, Context, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{IconButton, IconName, Link, Toggle, ToggleGroup, ToggleGroupItem, Toolbar, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Layouts", view: layouts },
];

fn layouts(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            stack()
                .child(row_block(
                    "Horizontal",
                    Toolbar::new("recording")
                        .label("Recording")
                        .child(
                            Toggle::new("arm", "Arm microphone")
                                .icon(IconName::Mic)
                                .icon_only(true)
                                .pressed(true),
                        )
                        .child(
                            Toggle::new("monitor", "Monitor input")
                                .icon(IconName::Headphones)
                                .icon_only(true),
                        )
                        .separator()
                        .child(icon_button("volume", "Volume", IconName::VolumeUp))
                        .child(icon_button("settings", "Settings", IconName::Tune))
                        .child(icon_button("save", "Save take", IconName::Save)),
                    cx,
                ))
                .child(row_block(
                    "Vertical",
                    Toolbar::new("view")
                        .label("View")
                        .orientation(Axis::Vertical)
                        .child(icon_button("list", "List view", IconName::List))
                        .child(icon_button("table", "Table view", IconName::Table))
                        .child(icon_button("chart", "Chart view", IconName::BarChart)),
                    cx,
                ))
                .child(row_block(
                    "With a group",
                    Toolbar::new("text")
                        .label("Text style")
                        .child(
                            ToggleGroup::new("emphasis")
                                .label("Emphasis")
                                .items([
                                    ToggleGroupItem::new("bold", "B"),
                                    ToggleGroupItem::new("italic", "I"),
                                    ToggleGroupItem::new("underline", "U"),
                                ])
                                .value(["bold"]),
                        )
                        .separator()
                        .child(icon_button("clear", "Clear formatting", IconName::Delete)),
                    cx,
                ))
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        armed: true,
        monitor: false,
        channels: vec!["stereo".into()],
        emphasis: vec!["bold".into()],
    })
    .into()
}

fn icon_button(id: &'static str, label: &'static str, icon: IconName) -> IconButton {
    IconButton::new(id, label, icon)
}

struct Page {
    armed: bool,
    monitor: bool,
    channels: Vec<SharedString>,
    emphasis: Vec<SharedString>,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let (armed, monitor, channels, emphasis) =
            (page.clone(), page.clone(), page.clone(), page);

        column()
            .gap(tokens::SPACE_4)
            .child(
                Toolbar::new("recording")
                    .label("Recording")
                    .child(
                        Toggle::new("arm", "Arm microphone")
                            .icon(IconName::Mic)
                            .icon_only(true)
                            .pressed(self.armed)
                            .on_pressed_change(move |pressed, _, cx| {
                                armed.update(cx, |page, cx| {
                                    page.armed = pressed;
                                    cx.notify();
                                })
                            }),
                    )
                    .child(
                        Toggle::new("monitor", "Monitor input")
                            .icon(IconName::Headphones)
                            .icon_only(true)
                            .pressed(self.monitor)
                            .on_pressed_change(move |pressed, _, cx| {
                                monitor.update(cx, |page, cx| {
                                    page.monitor = pressed;
                                    cx.notify();
                                })
                            }),
                    )
                    .separator()
                    .child(
                        ToggleGroup::new("channels")
                            .label("Channels")
                            .multiple(false)
                            .items([
                                ToggleGroupItem::new("mono", "Mono"),
                                ToggleGroupItem::new("stereo", "Stereo"),
                            ])
                            .value(self.channels.clone())
                            .on_value_change(move |value, _, cx| {
                                channels.update(cx, |page, cx| {
                                    page.channels = value.to_vec();
                                    cx.notify();
                                })
                            }),
                    )
                    .separator()
                    .child(icon_button("volume", "Volume", IconName::VolumeUp))
                    .child(icon_button("settings", "Settings", IconName::Tune))
                    .child(icon_button("save", "Save take", IconName::Save))
                    .child(
                        div()
                            .flex()
                            .items_center()
                            .h_full()
                            .ml(tokens::SPACE_3)
                            .px(px(2.0))
                            .child(Link::new("shortcuts", "Shortcuts").on_click(|_, _, _| {})),
                    ),
            )
            .child(
                div()
                    .flex()
                    .gap(px(24.0))
                    .items_start()
                    .child(
                        Toolbar::new("text")
                            .label("Text style")
                            .child(
                                ToggleGroup::new("emphasis")
                                    .label("Emphasis")
                                    .items([
                                        ToggleGroupItem::new("bold", "B"),
                                        ToggleGroupItem::new("italic", "I"),
                                        ToggleGroupItem::new("underline", "U"),
                                    ])
                                    .value(self.emphasis.clone())
                                    .on_value_change(move |value, _, cx| {
                                        emphasis.update(cx, |page, cx| {
                                            page.emphasis = value.to_vec();
                                            cx.notify();
                                        })
                                    }),
                            )
                            .separator()
                            .child(icon_button("clear", "Clear formatting", IconName::Delete)),
                    )
                    .child(
                        Toolbar::new("view")
                            .label("View")
                            .orientation(Axis::Vertical)
                            .child(icon_button("list", "List view", IconName::List))
                            .child(icon_button("table", "Table view", IconName::Table))
                            .child(icon_button("chart", "Chart view", IconName::BarChart)),
                    ),
            )
    }
}
