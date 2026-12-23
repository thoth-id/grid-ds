use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Date, InputDate, tokens};

struct PickADate {
    date: Option<Date>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| PickADate { date: None }).into()
}

impl Render for PickADate {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputDate::new("due")
                    .label("Due date")
                    .value(self.date)
                    .on_value_change(cx.listener(|view, value: &Option<Date>, _, cx| {
                        view.date = *value;
                        cx.notify();
                    })),
            )
    }
}
