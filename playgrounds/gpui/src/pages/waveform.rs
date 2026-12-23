use super::knob::{Bench, bench};
use super::{caption, column, still};
use gpui::{AnyView, App, Div, Window, div, prelude::*, px};
use grid_gpui::{Waveform, WaveformFormat, WaveformSelection};

/// Peaks of speech: bursts and pauses, from a fixed seed so every run draws the same.
fn envelope(count: usize, seed: u64, is_pairs: bool) -> Vec<f32> {
    let mut state = seed;
    let mut random = move || {
        state = state * 16807 % 2147483647;
        state as f32 / 2147483647.0
    };
    let mut peaks = Vec::new();

    for index in 0..count {
        let t = index as f32 / count as f32;
        let speech = 0.5 + 0.5 * (t * 60.0 + (t * 13.0).sin() * 2.0).sin();
        let pause = if (t * 23.0).sin() > 0.85 { 0.12 } else { 1.0 };
        let level = ((0.15 + 0.7 * speech * speech) * pause * (0.55 + 0.45 * random())).min(1.0);

        if is_pairs {
            peaks.push(-level * (0.8 + 0.2 * random()));
        }

        peaks.push(level);
    }

    peaks
}

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Formats", view: formats },
    super::Tab { label: "States", view: states },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    bench(
        |page, handle, _, cx| {
            let start = page.number("start", 96.0);
            let end = page.number("end", 131.0);
            let selection = (!start.is_nan()).then_some(WaveformSelection { start, end });
            let store_start = Bench::store(handle, "start");
            let store_end = Bench::store(handle, "end");

            div()
                .max_w(px(760.0))
                .child(caption(
                    "Episode 42, Data Coffee (4:12). Drag in the waveform to select a region, drag the ruler to scrub.",
                    cx,
                ))
                .child(
                    Waveform::new("episode", 252.0)
                        .peaks(envelope(900, 42, false))
                        .value(page.number("episode", 83.0))
                        .selectable(true)
                        .selection(selection)
                        .label("Episode 42 playhead")
                        .on_value_change(Bench::store(handle, "episode"))
                        .on_selection_change(move |selection, window, cx| match selection {
                            Some(selection) => {
                                store_start(selection.start, window, cx);
                                store_end(selection.end, window, cx);
                            }
                            None => store_start(f32::NAN, window, cx),
                        }),
                )
                .child(
                    caption("Intro jingle, min/max pairs, no selection", cx).mt(px(24.0)),
                )
                .child(
                    Waveform::new("jingle", 18.0)
                        .peaks(envelope(400, 7, true))
                        .format(WaveformFormat::Pairs)
                        .height(72.0)
                        .value(page.number("jingle", 2.4))
                        .label("Jingle playhead")
                        .on_value_change(Bench::store(handle, "jingle")),
                )
        },
        cx,
    )
}

fn block(text: &'static str, waveform: Waveform, cx: &App) -> Div {
    div()
        .child(caption(text, cx))
        .child(div().w(px(520.0)).child(waveform))
}

fn formats(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            column()
                .child(block(
                    "Peaks",
                    Waveform::new("peaks", 252.0)
                        .peaks(envelope(900, 42, false))
                        .value(83.0)
                        .label("Peaks"),
                    cx,
                ))
                .child(block(
                    "Min and max pairs",
                    Waveform::new("pairs", 18.0)
                        .peaks(envelope(400, 7, true))
                        .format(WaveformFormat::Pairs)
                        .value(2.4)
                        .label("Pairs"),
                    cx,
                ))
        },
        cx,
    )
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let waveform = |id| {
                Waveform::new(id, 252.0)
                    .peaks(envelope(900, 42, false))
                    .value(83.0)
                    .height(72.0)
                    .label(id)
            };

            column()
                .child(block("Default", waveform("Default"), cx))
                .child(block(
                    "Selection",
                    waveform("Selection")
                        .selectable(true)
                        .selection(Some(WaveformSelection { start: 96.0, end: 131.0 })),
                    cx,
                ))
                .child(block("No time", waveform("No time").show_time(false), cx))
                .child(block("Disabled", waveform("Disabled").disabled(true), cx))
        },
        cx,
    )
}
