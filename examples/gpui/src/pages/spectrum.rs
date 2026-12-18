use super::bar_chart::caption;
use super::still;
use gpui::{AnyView, App, Window, div, prelude::*, px};
use grid_gpui::{Spectrum, SpectrumMode, tokens};

/// A voice-like spectrum: a few formant peaks over a falling slope, the same each time.
pub fn frame(count: usize, rate: f32) -> Vec<f32> {
    (0..count)
        .map(|index| {
            let f = (index as f32 + 0.5) * rate / 2.0 / count as f32;
            let peak = |centre: f32, width: f32| (f / centre).log2().powi(2) * width;

            (-14.0 - 20.0 * (1.0 + f / 200.0).log10()
                + 16.0 * (-peak(180.0 + 30.0 * 1f32.sin(), 6.0)).exp()
                + 12.0 * (-peak(450.0 + 80.0 * 1.3f32.sin(), 5.0)).exp()
                + 9.0 * (-peak(2400.0 + 300.0 * 0.7f32.sin(), 4.0)).exp()
                - (f - 16000.0).max(0.0) / 200.0)
                .clamp(-90.0, 0.0)
        })
        .collect()
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let column = |text, spectrum: Spectrum| {
                div()
                    .flex_1()
                    .min_w(px(280.0))
                    .child(caption(text, cx))
                    .child(spectrum)
            };

            div()
                .flex()
                .gap(tokens::SPACE_6)
                .child(column(
                    "Bars: host voice, episode 42",
                    Spectrum::new("bars")
                        .bins(frame(1024, 48000.0))
                        .label("Host voice"),
                ))
                .child(column(
                    "Line: master bus",
                    Spectrum::new("line")
                        .mode(SpectrumMode::Line)
                        .bins(frame(1024, 48000.0))
                        .label("Master bus"),
                ))
        },
        cx,
    )
}
