use super::{column, matrix, row_block, size, stack, still};
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, prelude::*};
use grid_gpui::{IconName, ToggleGroup, ToggleGroupItem, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Types", view: types },
    super::Tab { label: "Sizes", view: sizes },
];

fn status() -> [ToggleGroupItem; 4] {
    [
        ToggleGroupItem::new("paid", "Paid"),
        ToggleGroupItem::new("due", "Due"),
        ToggleGroupItem::new("overdue", "Overdue"),
        ToggleGroupItem::new("draft", "Draft").disabled(true),
    ]
}

fn types(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            stack()
                .child(row_block(
                    "Multiple",
                    ToggleGroup::new("multiple")
                        .label("Status filter")
                        .items(status())
                        .value(["paid", "due"]),
                    cx,
                ))
                .child(row_block(
                    "Single",
                    ToggleGroup::new("single")
                        .label("Status")
                        .multiple(false)
                        .items(status())
                        .value(["due"]),
                    cx,
                ))
                .child(row_block(
                    "Icons",
                    ToggleGroup::new("icons")
                        .label("View")
                        .multiple(false)
                        .items([
                            ToggleGroupItem::new("list", "List").icon(IconName::List),
                            ToggleGroupItem::new("table", "Table").icon(IconName::Table),
                            ToggleGroupItem::new("chart", "Chart").icon(IconName::BarChart),
                        ])
                        .value(["list"]),
                    cx,
                ))
                .child(row_block(
                    "Icon only",
                    ToggleGroup::new("icon-only")
                        .label("Layout")
                        .multiple(false)
                        .items([
                            ToggleGroupItem::new("list", "List").icon(IconName::List).icon_only(true),
                            ToggleGroupItem::new("table", "Table").icon(IconName::Table).icon_only(true),
                            ToggleGroupItem::new("chart", "Chart").icon(IconName::BarChart).icon_only(true),
                        ])
                        .value(["list"]),
                    cx,
                ))
        },
        cx,
    )
}

fn sizes(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["multiple", "single"], &["sm", "md", "lg"], cx, |row, col| {
                let items = [
                    ToggleGroupItem::new("a", "Paid"),
                    ToggleGroupItem::new("b", "Due"),
                    ToggleGroupItem::new("c", "Overdue"),
                ];
                let group = ToggleGroup::new(("size", row * 2 + col)).size(size(row)).items(items);

                if col == 1 {
                    group.label("Single").multiple(false).value(["b"])
                } else {
                    group.label("Multiple").value(["a"])
                }
                .into_any_element()
            })
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        status: vec!["paid".into(), "due".into()],
        channels: vec!["stereo".into()],
    })
    .into()
}

struct Page {
    status: Vec<SharedString>,
    channels: Vec<SharedString>,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let channels = page.clone();

        column()
            .gap(tokens::SPACE_4)
            .child(
                ToggleGroup::new("status")
                    .label("Status filter")
                    .items([
                        ToggleGroupItem::new("paid", "Paid"),
                        ToggleGroupItem::new("due", "Due"),
                        ToggleGroupItem::new("overdue", "Overdue"),
                        ToggleGroupItem::new("draft", "Draft").disabled(true),
                    ])
                    .value(self.status.clone())
                    .on_value_change(move |value, _, cx| {
                        page.update(cx, |page, cx| {
                            page.status = value.to_vec();
                            cx.notify();
                        })
                    }),
            )
            .child(
                ToggleGroup::new("channels")
                    .label("Channels")
                    .multiple(false)
                    .items([
                        ToggleGroupItem::new("mono", "Mono"),
                        ToggleGroupItem::new("stereo", "Stereo"),
                        ToggleGroupItem::new("surround", "Surround").icon(IconName::Menu),
                    ])
                    .value(self.channels.clone())
                    .on_value_change(move |value, _, cx| {
                        channels.update(cx, |page, cx| {
                            page.channels = value.to_vec();
                            cx.notify();
                        })
                    }),
            )
    }
}
