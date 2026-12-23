use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{NavigationItem, NavigationLink, NavigationMenu, tokens};

struct Controlled {
    open: Option<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Controlled { open: None }).into()
}

impl Render for Controlled {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let menu = NavigationMenu::new("controlled")
            .items([
                NavigationItem::new("Pricing").on_click(|_, _, _| {
                    // Open the page here.
                }),
                NavigationItem::new("Help")
                    .links([NavigationLink::new("Docs").on_select(|_, _| {
                        // Open the page here.
                    })])
                    .value("help"),
            ])
            .value(self.open.clone())
            .on_value_change(move |open, _, cx| {
                view.update(cx, |page, cx| {
                    page.open = open.clone();
                    cx.notify();
                })
            });
        let open = self.open.clone().unwrap_or_else(|| "none".into());

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(260.0))
            .h(px(180.0))
            .child(menu)
            .child(format!("Open panel: {open}"))
    }
}
