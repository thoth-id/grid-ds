use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Date, InputDate, tokens};

const REVIEW: Date = Date {
    year: 2026,
    month: 12,
    day: 18,
};

struct ControlledValue {
    date: Option<Date>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ControlledValue { date: Some(REVIEW) }).into()
}

impl Render for ControlledValue {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let chosen = self.date.map_or_else(
            || "none".to_string(),
            |date| format!("{}-{:02}-{:02}", date.year, date.month, date.day),
        );

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputDate::new("review")
                    .label("Review")
                    .value(self.date)
                    .on_value_change(cx.listener(|view, value: &Option<Date>, _, cx| {
                        view.date = *value;
                        cx.notify();
                    })),
            )
            .child(format!("Chosen: {chosen}"))
    }
}
