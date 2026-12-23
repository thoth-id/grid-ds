use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{MenuItem, Menubar, MenubarMenu, tokens};

struct AnEditor {
    last: &'static str,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| AnEditor { last: "nothing" }).into()
}

impl Render for AnEditor {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let item = |label: &'static str, shortcut: &'static str| {
            let view = view.clone();

            MenuItem::new(label)
                .shortcut(shortcut)
                .on_select(move |_, cx| {
                    view.update(cx, |page, cx| {
                        page.last = label;
                        cx.notify();
                    })
                })
        };
        let bar = Menubar::new("editor")
            .label("Editor")
            .menu(MenubarMenu::new("File").items([
                item("New file", "⌘N"),
                item("Open", "⌘O"),
                MenuItem::separator(),
                item("Save", "⌘S"),
            ]))
            .menu(MenubarMenu::new("Edit").items([item("Undo", "⌘Z"), item("Redo", "⇧⌘Z")]))
            .menu(MenubarMenu::new("View").items([item("Zoom in", "⌘+"), item("Zoom out", "⌘-")]));

        div()
            .flex()
            .flex_col()
            .items_start()
            .gap(tokens::SPACE_4)
            .child(bar)
            .child(format!("Ran: {}", self.last))
    }
}
