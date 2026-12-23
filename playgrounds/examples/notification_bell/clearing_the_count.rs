use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Button, NotificationBell};

struct ClearingTheCount {
    count: usize,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ClearingTheCount { count: 3 }).into()
}

impl Render for ClearingTheCount {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let add = view.clone();

        div()
            .flex()
            .items_center()
            .gap(px(24.0))
            .child(
                NotificationBell::new("bell")
                    .count(self.count)
                    .on_click(move |_, _, cx| {
                        view.update(cx, |view, cx| {
                            view.count = 0;
                            cx.notify();
                        })
                    }),
            )
            .child(
                Button::new("add", "Add a notification").on_click(move |_, _, cx| {
                    add.update(cx, |view, cx| {
                        view.count += 1;
                        cx.notify();
                    })
                }),
            )
    }
}
