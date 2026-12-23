use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window};
use grid_gpui::{ToggleGroup, ToggleGroupItem};

struct StatusFilter {
    value: Vec<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| StatusFilter {
        value: vec!["paid".into(), "due".into()],
    })
    .into()
}

impl Render for StatusFilter {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        ToggleGroup::new("status")
            .label("Status filter")
            .items([
                ToggleGroupItem::new("paid", "Paid"),
                ToggleGroupItem::new("due", "Due"),
                ToggleGroupItem::new("overdue", "Overdue"),
                ToggleGroupItem::new("draft", "Draft").disabled(true),
            ])
            .value(self.value.clone())
            .on_value_change(move |value, _, cx| {
                view.update(cx, |filter, cx| {
                    filter.value = value.to_vec();
                    cx.notify();
                })
            })
    }
}
