use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window};
use grid_gpui::{SegmentedControl, SegmentedControlItem};

struct Filter {
    period: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Filter { period: "30".into() }).into()
}

impl Render for Filter {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let filter = cx.entity();

        SegmentedControl::new("period")
            .label("Period")
            .items([
                SegmentedControlItem::new("7", "7 days"),
                SegmentedControlItem::new("30", "30 days"),
                SegmentedControlItem::new("90", "90 days"),
                SegmentedControlItem::new("all", "All"),
            ])
            .value(self.period.clone())
            .on_value_change(move |value, _, cx| {
                filter.update(cx, |filter, cx| {
                    filter.period = value.clone();
                    cx.notify();
                })
            })
    }
}
