use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::Fader;

struct WithAMeter {
    master: f32,
    mic: f32,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| WithAMeter {
        master: 0.0,
        mic: -4.0,
    })
    .into()
}

impl Render for WithAMeter {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (on_mic, on_master) = (cx.entity(), cx.entity());
        let mic = Fader::new("mic")
            .label("Mic volume")
            .value(self.mic)
            .default_value(-4.0)
            .meter(-18.0)
            .on_value_change(move |value, _, cx| {
                on_mic.update(cx, |page, cx| {
                    page.mic = value;
                    cx.notify();
                })
            });
        let master = Fader::new("master")
            .label("Master volume")
            .value(self.master)
            .meter([-12.0, -9.0])
            .on_value_change(move |value, _, cx| {
                on_master.update(cx, |page, cx| {
                    page.master = value;
                    cx.notify();
                })
            });

        div().flex().gap(px(32.0)).child(mic).child(master)
    }
}
