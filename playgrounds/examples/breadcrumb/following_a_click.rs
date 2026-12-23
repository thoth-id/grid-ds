use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{Breadcrumb, BreadcrumbItem, tokens};

struct FollowingAClick {
    opened: &'static str,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| FollowingAClick { opened: "nothing" }).into()
}

impl Render for FollowingAClick {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let open = |label: &'static str| {
            let view = view.clone();

            BreadcrumbItem::new(label).on_click(move |_, _, cx| {
                view.update(cx, |page, cx| {
                    page.opened = label;
                    cx.notify();
                })
            })
        };

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .child(
                Breadcrumb::new("path")
                    .item(open("Projects"))
                    .item(open("Q4 report"))
                    .item(BreadcrumbItem::new("Settings")),
            )
            .child(format!("Opened: {}", self.opened))
    }
}
