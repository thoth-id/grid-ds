use super::row;
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, prelude::*,
};
use grid_gpui::{SegmentedControl, SegmentedControlItem};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        period: "week".into(),
    })
    .into()
}

struct Page {
    period: SharedString,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();

        row().child(
            SegmentedControl::new("period")
                .label("Period")
                .items([
                    SegmentedControlItem::new("day", "Day"),
                    SegmentedControlItem::new("week", "Week"),
                    SegmentedControlItem::new("month", "Month"),
                    SegmentedControlItem::new("year", "Year").disabled(true),
                ])
                .value(self.period.clone())
                .on_value_change(move |value, _, cx| {
                    page.update(cx, |page, cx| {
                        page.period = value.clone();
                        cx.notify();
                    })
                }),
        )
    }
}
