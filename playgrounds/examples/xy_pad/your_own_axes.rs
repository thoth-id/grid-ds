use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};
use grid_gpui::{XyPad, XyValue};

const INITIAL: XyValue = XyValue { x: 120.0, y: 40.0 };

struct YourOwnAxes {
    value: XyValue,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| YourOwnAxes { value: INITIAL }).into()
}

impl Render for YourOwnAxes {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        XyPad::new("delay")
            .label("Delay time and feedback")
            .x_label("Time")
            .x_min(0.0)
            .x_max(200.0)
            .y_label("Feedback")
            .step(5.0)
            .big_step(25.0)
            .format_x(|time| format!("{time} ms").into())
            .default_value(INITIAL)
            .value(self.value)
            .on_value_change(move |value, _, cx| {
                view.update(cx, |page, cx| {
                    page.value = value;
                    cx.notify();
                })
            })
    }
}
