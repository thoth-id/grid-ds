use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Spectrum, SpectrumMode};

/// Sample bins in dB, from 0 to 24 kHz: a level that falls, with one resonance.
fn bins() -> Vec<f32> {
    (0..1024)
        .map(|index| {
            let frequency = (index as f32 + 0.5) * 24000.0 / 1024.0;
            let resonance = (-6.0 * (frequency / 1800.0).log2().powi(2)).exp();

            -12.0 - 18.0 * (1.0 + frequency / 300.0).log10() + 14.0 * resonance
        })
        .collect()
}

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(560.0)).child(
        Spectrum::new("guitar")
            .bins(bins())
            .label("Guitar")
            .mode(SpectrumMode::Line)
            .f_min(60.0)
            .f_max(8000.0)
            .min(-60.0)
            .height(120.0),
    )
}
