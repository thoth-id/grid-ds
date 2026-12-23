use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::Waveform;

/// Sample peaks, precomputed once per file.
fn peaks() -> impl Iterator<Item = f32> {
    (0..600).map(|index| {
        let index = index as f32;

        0.1 + 0.8 * ((index * 0.37).sin() * (index * 0.043).sin()).abs()
    })
}

struct SeekInARecording {
    peaks: Vec<f32>,
    time: f32,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| SeekInARecording {
        peaks: peaks().collect(),
        time: 83.0,
    })
    .into()
}

impl Render for SeekInARecording {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let waveform = Waveform::new("episode", 252.0)
            .label("Episode 42")
            .peaks(self.peaks.iter().copied())
            .value(self.time)
            .on_value_change(move |time, _, cx| {
                view.update(cx, |page, cx| {
                    page.time = time;
                    cx.notify();
                })
            });

        div().w_full().max_w(px(640.0)).child(waveform)
    }
}
