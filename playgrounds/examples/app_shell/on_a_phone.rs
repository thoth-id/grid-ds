use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{
    ActiveTheme, AppShell, AppShellActions, AppShellContent, AppShellTabBar, ButtonVariant, IconButton, IconName,
    TabBar, TabBarItem, tokens,
};

struct OnAPhone {
    tab: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| OnAPhone { tab: "home".into() }).into()
}

impl Render for OnAPhone {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let tabs = TabBar::new("tabs")
            .items([
                TabBarItem::new("home", "Home", IconName::Home),
                TabBarItem::new("orders", "Orders", IconName::Inbox),
                TabBarItem::new("account", "Account", IconName::Person),
            ])
            .value(self.tab.clone())
            .on_value_change(move |tab, _, cx| {
                view.update(cx, |page, cx| {
                    page.tab = tab.clone();
                    cx.notify();
                })
            });
        // A real app keeps the default breakpoint. This one shows phone mode in any window.
        let shell = AppShell::new("on-a-phone")
            .breakpoint(px(100000.0))
            .height(px(360.0))
            .child(
                AppShellActions::new().child(
                    IconButton::new("notifications", "Notifications", IconName::Notifications)
                        .variant(ButtonVariant::Ghost),
                ),
            )
            .child(
                AppShellContent::new().child(
                    div()
                        .p(tokens::SPACE_4)
                        .child(format!("Open tab: {}", self.tab)),
                ),
            )
            .child(AppShellTabBar::new().child(tabs));

        div()
            .w_full()
            .max_w(px(390.0))
            .border_1()
            .border_color(cx.theme().colors.line)
            .child(shell)
    }
}
