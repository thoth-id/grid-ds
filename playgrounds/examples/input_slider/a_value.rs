use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::InputSlider;

struct AValue {
    volume: f32,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| AValue { volume: 64.0 }).into()
}

impl Render for AValue {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let slider = InputSlider::new("volume")
            .label("Volume")
            .value(self.volume)
            .on_value_change(move |value, _, cx| {
                view.update(cx, |view, cx| {
                    view.volume = value;
                    cx.notify();
                })
            });

        div().w_full().max_w(px(420.0)).child(slider)
    }
}
