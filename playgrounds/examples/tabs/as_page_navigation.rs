use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
};
use grid_gpui::{TabItem, Tabs, tokens};

struct AsPageNavigation {
    page: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| AsPageNavigation {
        page: "orders".into(),
    })
    .into()
}

impl Render for AsPageNavigation {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let tabs = Tabs::new("navigation")
            .label("Store")
            .items([
                TabItem::new("orders", "Orders"),
                TabItem::new("products", "Products"),
                TabItem::new("customers", "Customers"),
            ])
            .value(self.page.clone())
            .on_value_change(move |page, _, cx| {
                view.update(cx, |navigation, cx| {
                    navigation.page = page.clone();
                    cx.notify();
                })
            });

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .child(tabs)
            .child(format!("The app draws the {} page here.", self.page))
    }
}
