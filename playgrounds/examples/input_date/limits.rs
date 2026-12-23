use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Date, InputDate, tokens};

const FIRST: Date = Date {
    year: 2026,
    month: 12,
    day: 10,
};
const LAST: Date = Date {
    year: 2026,
    month: 12,
    day: 24,
};
const DELIVERY: Date = Date {
    year: 2026,
    month: 12,
    day: 18,
};

struct Limits {
    date: Option<Date>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Limits {
        date: Some(DELIVERY),
    })
    .into()
}

impl Render for Limits {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputDate::new("delivery")
                    .label("Delivery")
                    .hint("Between 10 and 24 December.")
                    .min(FIRST)
                    .max(LAST)
                    .value(self.date)
                    .on_value_change(cx.listener(|view, value: &Option<Date>, _, cx| {
                        view.date = *value;
                        cx.notify();
                    })),
            )
    }
}
