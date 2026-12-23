use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Date, InputDate, Language, Weekday, tokens};

const START: Date = Date {
    year: 2026,
    month: 12,
    day: 18,
};

struct LocaleAndWeekStart {
    date: Option<Date>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| LocaleAndWeekStart { date: Some(START) }).into()
}

impl Render for LocaleAndWeekStart {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputDate::new("start")
                    .label("Start date")
                    .locale(Language::PtBr)
                    .week_start(Weekday::Monday)
                    .value(self.date)
                    .on_value_change(cx.listener(|view, value: &Option<Date>, _, cx| {
                        view.date = *value;
                        cx.notify();
                    })),
            )
    }
}
