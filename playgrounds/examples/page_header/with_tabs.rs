use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
};
use grid_gpui::{
    Button, ButtonVariant, PageHeader, PageHeaderDescription, PageHeaderTitle, TabItem, Tabs,
    tokens,
};

struct WithTabs {
    tab: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| WithTabs {
        tab: "general".into(),
    })
    .into()
}

impl Render for WithTabs {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let tabs = Tabs::new("sections")
            .label("Workspace sections")
            .items([
                TabItem::new("general", "General"),
                TabItem::new("members", "Members").count(8),
                TabItem::new("billing", "Billing"),
            ])
            .value(self.tab.clone())
            .on_value_change(move |tab, _, cx| {
                view.update(cx, |page, cx| {
                    page.tab = tab.clone();
                    cx.notify();
                })
            });
        let header = PageHeader::new()
            .child(PageHeaderTitle::new("Workspace"))
            .child(PageHeaderDescription::new(
                "Name, members and billing for Acme Ltda.",
            ))
            .actions(Button::new("save", "Save changes").variant(ButtonVariant::Primary))
            .tabs(tabs);

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .child(header)
            .child(
                div()
                    .px(tokens::SPACE_6)
                    .child(format!("Open section: {}", self.tab)),
            )
    }
}
