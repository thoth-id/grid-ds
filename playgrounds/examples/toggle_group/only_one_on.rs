use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window};
use grid_gpui::{ToggleGroup, ToggleGroupItem};

struct Filter {
    value: Vec<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Filter {
        value: vec!["unread".into()],
    })
    .into()
}

impl Render for Filter {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        ToggleGroup::new("show-only")
            .label("Show only")
            .multiple(false)
            .items([
                ToggleGroupItem::new("mine", "Mine"),
                ToggleGroupItem::new("unread", "Unread"),
                ToggleGroupItem::new("flagged", "Flagged"),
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
