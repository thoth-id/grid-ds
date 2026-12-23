#[path = "../../../../examples/spectrum/a_line_over_part_of_the_range.rs"]
mod a_line_over_part_of_the_range;
#[path = "../../../../examples/spectrum/bars_of_a_voice.rs"]
mod bars_of_a_voice;
#[path = "../../../../examples/spectrum/moving_with_the_sound.rs"]
mod moving_with_the_sound;
mod playground;

use super::{ApiPart, Doc, Example, api, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Spectrum",
            note: "Made with Spectrum::new(id). It takes no AnalyserNode: use source.",
            rows: &[
                api(
                    "bins",
                    &["impl IntoIterator<Item = f32>"],
                    None,
                    "Levels in dB, spread linearly up to half the sample rate.",
                ),
                api(
                    "source",
                    &["Fn() -> Vec<f32>"],
                    None,
                    "Reads the bins on every frame, in place of bins.",
                ),
                api("sample_rate", &["f32"], Some("48000.0"), "Sample rate of the bins."),
                api("mode", &["SpectrumMode"], Some("SpectrumMode::Bars"), "Bars or Line."),
                api("bands", &["usize"], Some("48, or 120 for a line"), "Number of bands."),
                api("min", &["f32"], Some("-80.0"), "Bottom of the level axis, in dB."),
                api("max", &["f32"], Some("0.0"), "Top of the level axis, in dB."),
                api("f_min", &["f32"], Some("20.0"), "Lowest frequency in Hz."),
                api("f_max", &["f32"], Some("20000.0"), "Highest frequency in Hz."),
                api("height", &["f32"], Some("160.0"), "Height of the plot in px."),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    Some("\"Spectrum\""),
                    "Names the chart. It is read with the loudest frequency.",
                ),
            ],
        },
    ],
    donts: &["Use it for a few discrete values.", "Ask for the microphone when the page opens."],
    dos: &["Feed it the analyser of the signal you also meter.", "Name the chart with label."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/spectrum/bars_of_a_voice.rs"),
            text: "bins are dB values from low to high, as an analyser reports them.",
            title: "Bars of a voice",
            tsx: include_str!("../../../../examples/spectrum/bars_of_a_voice.tsx"),
            view: |_, cx| stateless(bars_of_a_voice::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/spectrum/a_line_over_part_of_the_range.rs"),
            text: "SpectrumMode::Line, with its own frequency and level range.",
            title: "A line over part of the range",
            tsx: include_str!("../../../../examples/spectrum/a_line_over_part_of_the_range.tsx"),
            view: |_, cx| stateless(a_line_over_part_of_the_range::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/spectrum/moving_with_the_sound.rs"),
            text: "A source is read on every frame. The bins are sample data and start from a button.",
            title: "Moving with the sound",
            tsx: include_str!("../../../../examples/spectrum/moving_with_the_sound.tsx"),
            view: moving_with_the_sound::example,
        },
    ],
    instead: &[
        ("Meter", "The level of a signal, not split by frequency."),
        ("BarChart", "A few discrete values."),
        ("Waveform", "A whole recording over time."),
    ],
    keyboard: &[],
    mouse: &[],
    name: "spectrum",
    playground: Some(playground::view),
    summary: "A frequency analyser on a log axis, as bars or as a line.",
};
