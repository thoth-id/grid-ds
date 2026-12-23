use super::{caption, column, noise, still, tick};
use gpui::{AnyView, App, Div, Window, div, prelude::*, px};
use grid_gpui::{Spectrum, SpectrumMode, tokens};

/// Returns a voice-like spectrum: a few formant peaks over a falling slope that drift over time.
fn frame(count: usize, rate: f32, window: &mut Window) -> Vec<f32> {
    let step = tick(window);

    voice(count, rate, step.map_or(1.0, |step| step * 0.08), step)
}

/// The frame at time `t`, with noise when a step is given.
fn voice(count: usize, rate: f32, t: f32, step: Option<f32>) -> Vec<f32> {
    (0..count)
        .map(|index| {
            let f = (index as f32 + 0.5) * rate / 2.0 / count as f32;
            let peak = |centre: f32, width: f32| (f / centre).log2().powi(2) * width;

            (-14.0 - 20.0 * (1.0 + f / 200.0).log10()
                + 16.0 * (-peak(180.0 + 30.0 * t.sin(), 6.0)).exp()
                + 12.0 * (-peak(450.0 + 80.0 * (t * 1.3).sin(), 5.0)).exp()
                + 9.0 * (-peak(2400.0 + 300.0 * (t * 0.7).sin(), 4.0)).exp()
                - (f - 16000.0).max(0.0) / 200.0
                + step.map_or(0.0, |step| (noise(step, index as f32) - 0.5) * 5.0))
                .clamp(-90.0, 0.0)
        })
        .collect()
}

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Modes", view: modes },
    super::Tab { label: "Ranges", view: ranges },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |window, cx| {
            let (bars, line) = (frame(1024, 48000.0, window), frame(1024, 48000.0, window));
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
                        .bins(bars)
                        .label("Host voice"),
                ))
                .child(column(
                    "Line: master bus",
                    Spectrum::new("line")
                        .mode(SpectrumMode::Line)
                        .bins(line)
                        .label("Master bus"),
                ))
        },
        cx,
    )
}

fn block(text: &'static str, spectrum: Spectrum, cx: &App) -> Div {
    div()
        .child(caption(text, cx))
        .child(div().w(px(420.0)).child(spectrum))
}

fn static_bins() -> Vec<f32> {
    voice(1024, 48000.0, 1.0, None)
}

fn modes(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            column()
                .child(block("Bars", Spectrum::new("bars").bins(static_bins()).label("Bars"), cx))
                .child(block(
                    "Line",
                    Spectrum::new("line")
                        .mode(SpectrumMode::Line)
                        .bins(static_bins())
                        .label("Line"),
                    cx,
                ))
        },
        cx,
    )
}

fn ranges(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            column()
                .child(block("Full range", Spectrum::new("full").bins(static_bins()).label("Full range"), cx))
                .child(block(
                    "20 Hz to 2 kHz",
                    Spectrum::new("low").bins(static_bins()).f_max(2000.0).label("Low end"),
                    cx,
                ))
                .child(block(
                    "16 bands",
                    Spectrum::new("bands").bins(static_bins()).bands(16).label("Few bands"),
                    cx,
                ))
                .child(block(
                    "Height 64",
                    Spectrum::new("short").bins(static_bins()).height(64.0).label("Short"),
                    cx,
                ))
        },
        cx,
    )
}
