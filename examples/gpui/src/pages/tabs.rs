use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{TabItem, Tabs};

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

        div().w(px(600.0)).child(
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
