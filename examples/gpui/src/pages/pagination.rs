use super::column;
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, prelude::*, px};
use grid_gpui::Pagination;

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
