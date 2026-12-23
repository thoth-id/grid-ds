use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Button, DataList, Skeleton, tokens};

struct Record {
    is_loaded: bool,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Record { is_loaded: false }).into()
}

impl Render for Record {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let list = if self.is_loaded {
            DataList::new()
                .item("Client", "Acme Inc")
                .item("Total", "R$ 1,240.00")
        } else {
            DataList::new()
                .item("Client", Skeleton::new().width(px(120.0)))
                .item("Total", Skeleton::new().width(px(80.0)))
        };
        let label = if self.is_loaded {
            "Show loading"
        } else {
            "Show content"
        };

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_3)
            .w_full()
            .max_w(px(360.0))
            .child(list)
            .child(
                Button::new("toggle", label).on_click(cx.listener(|record, _, _, cx| {
                    record.is_loaded = !record.is_loaded;
                    cx.notify();
                })),
            )
    }
}
