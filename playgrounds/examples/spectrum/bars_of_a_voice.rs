use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::Spectrum;

/// Sample bins in dB, from 0 to 24 kHz, as an analyser reports them.
fn bins() -> Vec<f32> {
    (0..1024)
        .map(|index| {
            let frequency = (index as f32 + 0.5) * 24000.0 / 1024.0;
            let formant = |centre: f32| (-5.0 * (frequency / centre).log2().powi(2)).exp();

            -14.0 - 20.0 * (1.0 + frequency / 200.0).log10()
                + 16.0 * formant(190.0)
                + 12.0 * formant(500.0)
                + 9.0 * formant(2400.0)
        })
        .collect()
}

pub fn example() -> impl IntoElement {
    div()
        .w_full()
        .max_w(px(560.0))
        .child(Spectrum::new("voice").bins(bins()).label("Host voice"))
}
