use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{DateRange, InputDateRange};

struct PickAPeriod {
    period: Option<DateRange>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| PickAPeriod { period: None }).into()
}

impl Render for PickAPeriod {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(320.0)).child(
            InputDateRange::new("report")
                .label("Report period")
                .value(self.period)
                .on_value_change(cx.listener(|view, value: &Option<DateRange>, _, cx| {
                    view.period = *value;
                    cx.notify();
                })),
        )
    }
}
