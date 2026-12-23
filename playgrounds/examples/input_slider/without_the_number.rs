use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::InputSlider;

struct WithoutTheNumber {
    brightness: f32,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| WithoutTheNumber { brightness: 70.0 }).into()
}

impl Render for WithoutTheNumber {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let slider = InputSlider::new("brightness")
            .label("Brightness")
            .show_value(false)
            .value(self.brightness)
            .on_value_change(move |value, _, cx| {
                view.update(cx, |view, cx| {
                    view.brightness = value;
                    cx.notify();
                })
            });

        div().w_full().max_w(px(420.0)).child(slider)
    }
}
