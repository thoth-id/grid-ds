use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Date, DateRange, InputDateRange, tokens};

struct ControlledValue {
    period: Option<DateRange>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let period = Date::new(2026, 12, 1)
        .zip(Date::new(2026, 12, 18))
        .map(|(start, end)| DateRange { start, end });

    cx.new(|_| ControlledValue { period }).into()
}

impl Render for ControlledValue {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let chosen = self.period.map_or_else(
            || "No period".to_string(),
            |period| format!("From {} to {}", period.start, period.end),
        );

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(320.0))
            .child(
                InputDateRange::new("billing")
                    .label("Billing")
                    .value(self.period)
                    .on_value_change(cx.listener(|view, value: &Option<DateRange>, _, cx| {
                        view.period = *value;
                        cx.notify();
                    })),
            )
            .child(chosen)
    }
}
