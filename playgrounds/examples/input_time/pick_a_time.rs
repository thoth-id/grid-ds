use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{InputTime, Time};

struct PickATime {
    time: Option<Time>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| PickATime { time: None }).into()
}

impl Render for PickATime {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(200.0)).child(
            InputTime::new("start")
                .label("Start")
                .value(self.time)
                .on_value_change(cx.listener(|view, value: &Option<Time>, _, cx| {
                    view.time = *value;
                    cx.notify();
                })),
        )
    }
}
