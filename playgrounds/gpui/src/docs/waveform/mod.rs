#[path = "../../../../examples/waveform/minimum_and_maximum_pairs.rs"]
mod minimum_and_maximum_pairs;
mod playground;
#[path = "../../../../examples/waveform/seek_in_a_recording.rs"]
mod seek_in_a_recording;
#[path = "../../../../examples/waveform/select_a_region.rs"]
mod select_a_region;

use super::{ApiPart, Doc, Example, api, key, mouse};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Waveform",
            note: "Made with Waveform::new(id, duration). The app owns the playhead and the region.",
            rows: &[
                api(
                    "peaks",
                    &["impl IntoIterator<Item = f32>"],
                    None,
                    "One value per point from 0 to 1, or pairs from -1 to 1.",
                ),
                api("format", &["WaveformFormat"], Some("WaveformFormat::Abs"), "Abs or Pairs."),
                api("value", &["f32"], Some("0.0"), "Playhead in seconds."),
                api(
                    "on_value_change",
                    &["Fn(f32, &mut Window, &mut App)"],
                    None,
                    "Gets the new playhead.",
                ),
                api("selectable", &["bool"], Some("false"), "Lets a drag select a region."),
                api("selection", &["Option<WaveformSelection>"], Some("None"), "Selected region."),
                api(
                    "on_selection_change",
                    &["Fn(Option<WaveformSelection>, &mut Window, &mut App)"],
                    None,
                    "Gets the new region, or None.",
                ),
                api("step", &["f32"], Some("1.0"), "Seconds an arrow key seeks."),
                api("height", &["f32"], Some("96.0"), "Height of the plot in px."),
                api(
                    "show_time",
                    &["bool"],
                    Some("true"),
                    "Shows the time and the region under the track.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    Some("\"Playhead\""),
                    "Names the slider.",
                ),
                api("disabled", &["bool"], Some("false"), "Turns interaction off."),
            ],
        },
        ApiPart {
            name: "WaveformSelection",
            note: "A struct with two public fields.",
            rows: &[
                api("start", &["f32"], None, "Start in seconds."),
                api("end", &["f32"], None, "End in seconds."),
            ],
        },
    ],
    donts: &["Pass raw samples. Downsample them first.", "Use it for a level that is live."],
    dos: &["Compute the peaks once per file and pass them in.", "Name the track with label."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/waveform/seek_in_a_recording.rs"),
            text: "Click or drag to move the playhead. The peaks are computed once.",
            title: "Seek in a recording",
            tsx: include_str!("../../../../examples/waveform/seek_in_a_recording.tsx"),
            view: seek_in_a_recording::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/waveform/select_a_region.rs"),
            text: "With selectable, dragging selects a region and the ruler still scrubs.",
            title: "Select a region",
            tsx: include_str!("../../../../examples/waveform/select_a_region.tsx"),
            view: select_a_region::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/waveform/minimum_and_maximum_pairs.rs"),
            text: "WaveformFormat::Pairs takes a minimum and a maximum for each point.",
            title: "Minimum and maximum pairs",
            tsx: include_str!("../../../../examples/waveform/minimum_and_maximum_pairs.tsx"),
            view: minimum_and_maximum_pairs::example,
        },
    ],
    instead: &[
        ("Spectrum", "Live level by frequency."),
        ("Progress", "How far a task has gone, with nothing to seek."),
        ("InputSlider", "A value from a range."),
    ],
    keyboard: &[
        key(&["Tab"], "Focuses the track."),
        key(&["Left", "Right"], "Seeks one step and clears the region."),
        key(&["PageUp", "PageDown"], "Seeks ten steps forward or back and clears the region."),
        key(&["Home", "End"], "Goes to the start or the end and clears the region."),
        key(
            &["Shift+Left", "Shift+Right"],
            "With selectable, seeks one step and extends the region.",
        ),
        key(
            &["Shift+PageUp", "Shift+PageDown"],
            "With selectable, seeks ten steps and extends the region.",
        ),
        key(
            &["Shift+Home", "Shift+End"],
            "With selectable, extends the region to the start or the end.",
        ),
        key(&["Esc"], "Clears the region."),
    ],
    mouse: &[
        mouse(
            &["Click"],
            "",
            "Seeks. With selectable, on the peaks, also clears the region.",
        ),
        mouse(
            &["Drag"],
            "",
            "Seeks. With selectable, a drag on the peaks selects a region and a drag on the ruler seeks.",
        ),
    ],
    name: "waveform",
    playground: Some(playground::view),
    summary: "Audio peaks with a time ruler, a playhead and an optional selected region.",
};
