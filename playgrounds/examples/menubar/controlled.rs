use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
};
use grid_gpui::{MenuItem, Menubar, MenubarMenu, tokens};

struct Controlled {
    open: Option<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Controlled { open: None }).into()
}

impl Render for Controlled {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let bar = Menubar::new("controlled")
            .label("Editor")
            .menu(
                MenubarMenu::new("File")
                    .value("file")
                    .items([MenuItem::new("New file")]),
            )
            .menu(
                MenubarMenu::new("View")
                    .value("view")
                    .items([MenuItem::new("Zoom in")]),
            )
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
            .items_start()
            .gap(tokens::SPACE_4)
            .child(bar)
            .child(format!("Open menu: {open}"))
    }
}
