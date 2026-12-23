use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{IconName, NavigationItem, NavigationLink, NavigationMenu, tokens};

struct ASiteHeader {
    page: &'static str,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ASiteHeader { page: "Home" }).into()
}

impl Render for ASiteHeader {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let link = |label: &'static str| {
            let view = view.clone();

            NavigationLink::new(label).on_select(move |_, cx| {
                view.update(cx, |header, cx| {
                    header.page = label;
                    cx.notify();
                })
            })
        };
        let pricing = cx.listener(|header, _, _, cx| {
            header.page = "Pricing";
            cx.notify();
        });
        let menu = NavigationMenu::new("site").label("Site").items([
            NavigationItem::new("Product").links([
                link("Orders")
                    .description("Track every sale")
                    .icon(IconName::Inbox),
                link("Customers")
                    .description("Know who buys")
                    .icon(IconName::Person),
            ]),
            NavigationItem::new("Resources").links([link("Docs"), link("Changelog")]),
            NavigationItem::new("Pricing").on_click(pricing),
        ]);

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .h(px(260.0))
            .child(menu)
            .child(format!("Page: {}", self.page))
    }
}
