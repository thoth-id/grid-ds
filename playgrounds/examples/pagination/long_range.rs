use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};
use grid_gpui::Pagination;

struct LongRange {
    page: usize,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| LongRange { page: 10 }).into()
}

impl Render for LongRange {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        Pagination::new("long")
            .page(self.page)
            .page_count(20)
            .on_page_change(move |page, _, cx| {
                view.update(cx, |list, cx| {
                    list.page = page;
                    cx.notify();
                })
            })
    }
}
