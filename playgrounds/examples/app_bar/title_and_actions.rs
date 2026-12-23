use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, AppBar, AppBarAction, IconName, tokens};

struct TitleAndActions {
    last: &'static str,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| TitleAndActions { last: "nothing" }).into()
}

impl Render for TitleAndActions {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let action = |icon: IconName, label: &'static str| {
            let view = view.clone();

            AppBarAction::new(icon, label).on_click(move |_, _, cx| {
                view.update(cx, |screen, cx| {
                    screen.last = label;
                    cx.notify();
                })
            })
        };
        let screen = AppBar::new("title-and-actions", "Orders")
            .action(action(IconName::Search, "Search"))
            .action(action(IconName::Add, "New order"))
            .child(
                div()
                    .p(tokens::SPACE_4)
                    .child(format!("Pressed: {}", self.last)),
            );

        div()
            .w(px(360.0))
            .h(px(180.0))
            .border_1()
            .border_color(cx.theme().colors.line)
            .child(screen)
    }
}
