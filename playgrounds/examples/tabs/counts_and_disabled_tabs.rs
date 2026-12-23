use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window};
use grid_gpui::{TabItem, Tabs};

struct CountsAndDisabledTabs {
    tab: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| CountsAndDisabledTabs {
        tab: "tasks".into(),
    })
    .into()
}

impl Render for CountsAndDisabledTabs {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        Tabs::new("counts")
            .label("Project")
            .items([
                TabItem::new("overview", "Overview").content("Three tasks are due this week."),
                TabItem::new("tasks", "Tasks")
                    .count(12)
                    .content("Twelve open tasks."),
                TabItem::new("files", "Files")
                    .count(4)
                    .content("Four files."),
                TabItem::new("billing", "Billing").disabled(true),
            ])
            .value(self.tab.clone())
            .on_value_change(move |tab, _, cx| {
                view.update(cx, |page, cx| {
                    page.tab = tab.clone();
                    cx.notify();
                })
            })
    }
}
