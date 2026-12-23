use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::Knob;

fn format_pan(value: f32) -> SharedString {
    if value == 0.0 {
        "C".into()
    } else if value < 0.0 {
        format!("L{}", -value).into()
    } else {
        format!("R{value}").into()
    }
}

struct GainAndPan {
    gain: f32,
    pan: f32,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| GainAndPan {
        gain: 6.0,
        pan: -30.0,
    })
    .into()
}

impl Render for GainAndPan {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let (on_gain, on_pan) = (cx.entity(), cx.entity());
        let gain = Knob::new("gain")
            .label("Gain")
            .min(-12.0)
            .max(24.0)
            .default_value(6.0)
            .value(self.gain)
            .format(|db| format!("{db} dB").into())
            .on_value_change(move |value, _, cx| {
                on_gain.update(cx, |page, cx| {
                    page.gain = value;
                    cx.notify();
                })
            });
        let pan = Knob::new("pan")
            .label("Pan")
            .bipolar(true)
            .min(-100.0)
            .max(100.0)
            .default_value(-30.0)
            .value(self.pan)
            .format(format_pan)
            .on_value_change(move |value, _, cx| {
                on_pan.update(cx, |page, cx| {
                    page.pan = value;
                    cx.notify();
                })
            });

        div().flex().gap(px(32.0)).child(gain).child(pan)
    }
}
