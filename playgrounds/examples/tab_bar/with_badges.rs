use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{ActiveTheme, IconName, TabBar, TabBarItem};

struct WithBadges {
    value: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| WithBadges {
        value: "home".into(),
    })
    .into()
}

impl Render for WithBadges {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let bar = TabBar::new("with-badges")
            .items([
                TabBarItem::new("home", "Home", IconName::Home),
                TabBarItem::new("messages", "Messages", IconName::Mail)
                    .badge(3)
                    .badge_label("3 unread messages"),
                TabBarItem::new("alerts", "Alerts", IconName::Notifications).badge(120),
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
