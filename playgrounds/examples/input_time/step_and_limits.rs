use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{InputTime, Time};

struct StepAndLimits {
    time: Option<Time>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| StepAndLimits {
        time: Time::new(9, 30),
    })
    .into()
}

impl Render for StepAndLimits {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let mut field = InputTime::new("appointment")
            .label("Appointment")
            .step(30)
            .value(self.time)
            .hint("Open from 09:00 to 18:00.")
            .on_value_change(cx.listener(|view, value: &Option<Time>, _, cx| {
                view.time = *value;
                cx.notify();
            }));

        if let (Some(open), Some(close)) = (Time::new(9, 0), Time::new(18, 0)) {
            field = field.min(open).max(close);
        }

        div().w(px(200.0)).child(field)
    }
}
