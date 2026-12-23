use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
};
use grid_gpui::{SegmentedControl, SegmentedControlItem, tokens};

struct Views {
    view: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Views {
        view: "list".into(),
    })
    .into()
}

impl Render for Views {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let views = cx.entity();

        div()
            .flex()
            .flex_col()
            .items_center()
            .gap(tokens::SPACE_3)
            .child(
                SegmentedControl::new("view")
                    .label("View")
                    .items([
                        SegmentedControlItem::new("list", "List"),
                        SegmentedControlItem::new("board", "Board"),
                        SegmentedControlItem::new("calendar", "Calendar"),
                    ])
                    .value(self.view.clone())
                    .on_value_change(move |value, _, cx| {
                        views.update(cx, |views, cx| {
                            views.view = value.clone();
                            cx.notify();
                        })
                    }),
            )
            .child(format!("Showing the {} view", self.view))
    }
}
