use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{ActiveTheme, IconName, TabBar, TabBarItem};

struct ADisabledItem {
    value: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ADisabledItem {
        value: "home".into(),
    })
    .into()
}

impl Render for ADisabledItem {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let bar = TabBar::new("a-disabled-item")
            .items([
                TabBarItem::new("home", "Home", IconName::Home),
                TabBarItem::new("orders", "Orders", IconName::Inbox),
                TabBarItem::new("account", "Account", IconName::Person).disabled(true),
            ])
            .value(self.value.clone())
            .on_value_change(move |value, _, cx| {
                view.update(cx, |page, cx| {
                    page.value = value.clone();
                    cx.notify();
                })
            });

        div()
            .w(px(360.0))
            .border_1()
            .border_color(cx.theme().colors.line)
            .child(bar)
    }
}
