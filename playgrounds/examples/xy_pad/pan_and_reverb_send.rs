use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};
use grid_gpui::{XyPad, XyValue};

struct PanAndReverbSend {
    value: XyValue,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| PanAndReverbSend {
        value: XyValue { x: -30.0, y: 25.0 },
    })
    .into()
}

impl Render for PanAndReverbSend {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        XyPad::new("voice")
            .label("Voice pan and reverb")
            .y_label("Reverb")
            .value(self.value)
            .on_value_change(move |value, _, cx| {
                view.update(cx, |page, cx| {
                    page.value = value;
                    cx.notify();
                })
            })
    }
}
