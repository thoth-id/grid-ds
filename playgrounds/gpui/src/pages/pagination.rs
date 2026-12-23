use super::{caption, column, row, still};
use gpui::{
    AnyView, App, AppContext, Context, Div, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{Pagination, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Pages", view: pages },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page { long: 6, short: 2 }).into()
}

struct Page {
    long: usize,
    short: usize,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let short = page.clone();

        column()
            .gap(px(16.0))
            .child(
                Pagination::new("long")
                    .page_count(12)
                    .page(self.long)
                    .on_page_change(move |number, _, cx| {
                        page.update(cx, |page, cx| {
                            page.long = number;
                            cx.notify();
                        })
                    }),
            )
            .child(
                Pagination::new("short")
                    .page_count(5)
                    .page(self.short)
                    .on_page_change(move |number, _, cx| {
                        short.update(cx, |page, cx| {
                            page.short = number;
                            cx.notify();
                        })
                    }),
            )
    }
}

const COUNTS: [usize; 3] = [3, 7, 40];

fn block(label: &'static str, position: usize, cx: &App) -> Div {
    let paginations = COUNTS.iter().enumerate().map(|(index, count)| {
        let page = match position {
            0 => 1,
            1 => count.div_ceil(2),
            _ => *count,
        };

        Pagination::new(("pages", position * 3 + index))
            .page_count(*count)
            .page(page)
    });

    div()
        .flex()
        .flex_col()
        .child(caption(label, cx))
        .child(row().children(paginations))
}

fn pages(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            column()
                .gap(tokens::SPACE_6)
                .child(block("First page", 0, cx))
                .child(block("Middle page", 1, cx))
                .child(block("Last page", 2, cx))
        },
        cx,
    )
}
