use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Command, CommandGroup, CommandItem, IconName, tokens};

struct InThePage {
    last: &'static str,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| InThePage { last: "nothing" }).into()
}

impl Render for InThePage {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let item = |label: &'static str, icon: IconName| {
            let view = view.clone();

            CommandItem::new(label)
                .icon(icon)
                .on_select(move |_, cx| {
                    view.update(cx, |page, cx| {
                        page.last = label;
                        cx.notify();
                    })
                })
        };
        let command = Command::new("in-the-page").inline(true).groups([
            CommandGroup::new("Pages").items([
                item("Dashboard", IconName::Home)
                    .keywords("home start")
                    .shortcut("G D"),
                item("Orders", IconName::Inbox).shortcut("G O"),
            ]),
            CommandGroup::new("Actions").items([
                item("New order", IconName::Add).shortcut("N"),
                item("Export orders", IconName::Download).disabled(true),
            ]),
        ]);

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w_full()
            .max_w(px(420.0))
            .child(command)
            .child(format!("Ran: {}", self.last))
    }
}
