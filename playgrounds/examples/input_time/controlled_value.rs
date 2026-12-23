use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{InputTime, Time, tokens};

struct ControlledValue {
    time: Option<Time>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ControlledValue {
        time: Time::new(14, 15),
    })
    .into()
}

impl Render for ControlledValue {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let chosen = self
            .time
            .map_or_else(|| "none".to_string(), |time| time.to_string());

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(200.0))
            .child(
                InputTime::new("reminder")
                    .label("Reminder")
                    .value(self.time)
                    .on_value_change(cx.listener(|view, value: &Option<Time>, _, cx| {
                        view.time = *value;
                        cx.notify();
                    })),
            )
            .child(format!("Chosen: {chosen}"))
    }
}
