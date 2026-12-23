use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Waveform, WaveformFormat};

/// Sample peaks: a minimum and a maximum for each point.
fn peaks() -> impl Iterator<Item = f32> {
    (0..400).flat_map(|index| {
        let index = index as f32;
        let level = 0.1 + 0.8 * (index * 0.11).sin().abs();

        [-level * (0.5 + 0.4 * (index * 0.7).sin().abs()), level]
    })
}

struct MinimumAndMaximumPairs {
    peaks: Vec<f32>,
    time: f32,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| MinimumAndMaximumPairs {
        peaks: peaks().collect(),
        time: 2.4,
    })
    .into()
}

impl Render for MinimumAndMaximumPairs {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let waveform = Waveform::new("jingle", 18.0)
            .label("Jingle")
            .peaks(self.peaks.iter().copied())
            .format(WaveformFormat::Pairs)
            .height(72.0)
            .step(0.5)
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
