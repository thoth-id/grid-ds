use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};
use grid_gpui::Pagination;

struct FewPages {
    page: usize,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| FewPages { page: 1 }).into()
}

impl Render for FewPages {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        Pagination::new("few")
            .page(self.page)
            .page_count(5)
            .on_page_change(move |page, _, cx| {
                view.update(cx, |list, cx| {
                    list.page = page;
                    cx.notify();
                })
            })
    }
}
