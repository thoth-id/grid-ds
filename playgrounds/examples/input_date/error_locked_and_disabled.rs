use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Date, InputDate, tokens};

const SIGNED: Date = Date {
    year: 2026,
    month: 11,
    day: 3,
};
const ARCHIVED: Date = Date {
    year: 2026,
    month: 5,
    day: 20,
};

struct ErrorLockedAndDisabled {
    date: Option<Date>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ErrorLockedAndDisabled { date: None }).into()
}

impl Render for ErrorLockedAndDisabled {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputDate::new("due")
                    .label("Due date")
                    .error("Pick a date.")
                    .value(self.date)
                    .on_value_change(cx.listener(|view, value: &Option<Date>, _, cx| {
                        view.date = *value;
                        cx.notify();
                    })),
            )
            .child(
                InputDate::new("signed")
                    .label("Signed on")
                    .hint("Set by the contract.")
                    .value(Some(SIGNED))
                    .locked(true),
            )
            .child(
                InputDate::new("archived")
                    .label("Archived on")
                    .value(Some(ARCHIVED))
                    .disabled(true),
            )
    }
}
