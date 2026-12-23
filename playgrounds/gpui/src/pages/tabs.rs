use super::{block, column, still};
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{TabItem, Tabs, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Items", view: items },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        tab: "overview".into(),
    })
    .into()
}

struct Page {
    tab: SharedString,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();

        div().child(
            Tabs::new("project")
                .label("Project")
                .items([
                    TabItem::new("overview", "Overview")
                        .content(div().child("12 open tasks, 3 due this week.")),
                    TabItem::new("tasks", "Tasks")
                        .count(12)
                        .content(div().child("Task list")),
                    TabItem::new("files", "Files")
                        .count(4)
                        .content(div().child("Files")),
                    TabItem::new("settings", "Settings").disabled(true),
                ])
                .value(self.tab.clone())
                .on_value_change(move |value, _, cx| {
                    page.update(cx, |page, cx| {
                        page.tab = value.clone();
                        cx.notify();
                    })
                }),
        )
    }
}

fn tab_items(counts: bool, disabled: bool) -> [TabItem; 4] {
    let tasks = TabItem::new("tasks", "Tasks").content(div().child("Task list"));
    let files = TabItem::new("files", "Files").content(div().child("Files"));

    [
        TabItem::new("overview", "Overview").content(div().child("Overview of the project.")),
        if counts { tasks.count(12) } else { tasks },
        if counts { files.count(4) } else { files },
        TabItem::new("settings", "Settings")
            .disabled(disabled)
            .content(div().child("Settings")),
    ]
}

fn items(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            column()
                .gap(tokens::SPACE_6)
                .child(block(
                    "Plain",
                    div().w(px(480.0)).child(
                        Tabs::new("plain")
                            .label("Plain")
                            .items(tab_items(false, false))
                            .value("overview"),
                    ),
                    cx,
                ))
                .child(block(
                    "With counts",
                    div().w(px(480.0)).child(
                        Tabs::new("counts")
                            .label("Counts")
                            .items(tab_items(true, false))
                            .value("tasks"),
                    ),
                    cx,
                ))
                .child(block(
                    "With a disabled tab",
                    div().w(px(480.0)).child(
                        Tabs::new("disabled")
                            .label("Disabled")
                            .items(tab_items(false, true))
                            .value("overview"),
                    ),
                    cx,
                ))
        },
        cx,
    )
}
