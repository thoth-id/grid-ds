use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{IconName, List, ListRow, tokens};

struct RowsFromData {
    opened: &'static str,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| RowsFromData { opened: "nothing" }).into()
}

impl Render for RowsFromData {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let rows = [
            ("Settings", None, IconName::Settings),
            ("Notifications", Some("3 unread"), IconName::Notifications),
            ("Help", None, IconName::Help),
        ]
        .map(|(title, description, icon)| {
            let view = view.clone();
            let row = ListRow::new(title, title)
                .icon(icon)
                .chevron(true)
                .on_click(move |_, _, cx| {
                    view.update(cx, |page, cx| {
                        page.opened = title;
                        cx.notify();
                    })
                });

            match description {
                Some(text) => row.description(text),
                None => row,
            }
        });

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .max_w(px(480.0))
            .child(List::new("account").label("Account").children(rows))
            .child(format!("Opened: {}", self.opened))
    }
}
