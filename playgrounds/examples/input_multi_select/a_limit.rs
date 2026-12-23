use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{InputMultiSelect, InputOption};

const DAYS: [(&str, &str); 5] = [
    ("mon", "Monday"),
    ("tue", "Tuesday"),
    ("wed", "Wednesday"),
    ("thu", "Thursday"),
    ("fri", "Friday"),
];

struct ALimit {
    days: Vec<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ALimit {
        days: vec!["tue".into()],
    })
    .into()
}

impl Render for ALimit {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let options = DAYS.map(|(value, label)| InputOption::new(value, label));

        div().w(px(320.0)).child(
            InputMultiSelect::new("days", options)
                .label("Office days")
                .max(2)
                .hint("Pick up to two.")
                .value(self.days.clone())
                .on_value_change(cx.listener(|view, value: &Vec<SharedString>, _, cx| {
                    view.days = value.clone();
                    cx.notify();
                })),
        )
    }
}
