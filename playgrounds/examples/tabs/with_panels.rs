use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window};
use grid_gpui::{TabItem, Tabs};

struct WithPanels {
    tab: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| WithPanels {
        tab: "overview".into(),
    })
    .into()
}

impl Render for WithPanels {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        Tabs::new("with-panels")
            .label("Project")
            .items([
                TabItem::new("overview", "Overview").content("Three tasks are due this week."),
                TabItem::new("tasks", "Tasks").content("Review the contract and send the invoice."),
                TabItem::new("files", "Files").content("The brief and two drafts."),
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
