use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{Fader, FaderUnit, Orientation, tokens};

struct ASendLevelInPercent {
    send: f32,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ASendLevelInPercent { send: 60.0 }).into()
}

impl Render for ASendLevelInPercent {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let send = self.send;
        let fader = Fader::new("reverb")
            .label("Reverb send")
            .orientation(Orientation::Horizontal)
            .unit(FaderUnit::Percent)
            .value(send)
            .on_value_change(move |value, _, cx| {
                view.update(cx, |page, cx| {
                    page.send = value;
                    cx.notify();
                })
            });

        div()
            .flex()
            .flex_col()
            .items_center()
            .gap(tokens::SPACE_4)
            .child(fader)
            .child(if send == 0.0 {
                "No reverb".to_string()
            } else {
                format!("Reverb at {send}%")
            })
    }
}
