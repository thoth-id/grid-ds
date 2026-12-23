#[path = "../../../../examples/meter/clip_lamp.rs"]
mod clip_lamp;
#[path = "../../../../examples/meter/horizontal_with_a_readout.rs"]
mod horizontal_with_a_readout;
#[path = "../../../../examples/meter/live_levels.rs"]
mod live_levels;
mod playground;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Meter",
            note: "Made with Meter::new(id).",
            rows: &[
                api(
                    "value",
                    &["impl Into<MeterValue>"],
                    Some("MeterValue::Mono(f32::NEG_INFINITY)"),
                    "Level, or [left, right].",
                ),
                api(
                    "source",
                    &["Fn() -> MeterValue"],
                    None,
                    "Reads the level on every frame, in place of value. Not in React.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    Some("\"Level\""),
                    "Names the meter for screen readers.",
                ),
                api("unit", &["MeterUnit"], Some("MeterUnit::Db"), "Db or Linear."),
                api("min", &["f32"], Some("-60.0, or 0.0"), "Bottom of the range."),
                api("max", &["f32"], Some("0.0, or 1.0"), "Top of the range."),
                api("warn_at", &["f32"], Some("-12.0, or 0.7"), "Cells above it are warning."),
                api("clip_at", &["f32"], Some("-3.0, or 0.92"), "Cells above it are danger."),
                api(
                    "orientation",
                    &["Orientation"],
                    Some("Orientation::Vertical"),
                    "Direction of the cells.",
                ),
                api("segments", &["usize"], Some("24, or 32"), "Number of cells."),
                api("length", &["f32"], Some("160.0, or 200.0"), "Length in px."),
                api("thickness", &["f32"], Some("10.0"), "Width of a channel in px."),
                api("labels", &["bool"], Some("false"), "Shows L and R beside a stereo meter."),
                api("peak", &["bool"], Some("true"), "Holds a marker at the highest level."),
                api("peak_style", &["PeakStyle"], Some("PeakStyle::Cell"), "Cell or Tick."),
                api(
                    "peak_hold",
                    &["f32"],
                    Some("1200.0, or 1500.0"),
                    "How long the peak holds, in ms.",
                ),
                api("peak_decay", &["f32"], Some("0.5"), "Fall of the peak, in ranges per second."),
                api("clip", &["bool"], Some("false"), "Adds the clip lamp."),
                api(
                    "on_clip_reset",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Runs when the lamp is clicked.",
                ),
            ],
        },
    ],
    donts: &["Use it for progress.", "Rely on the colour alone when the level matters."],
    dos: &["Update value 30 to 60 times a second at most.", "Name the meter with label."],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/meter/live_levels.rs"),
            text: "A source is read on every frame. The levels here are sample data and start from a button.",
            title: "Live levels",
            tsx: include_str!("../../../../examples/meter/live_levels.tsx"),
            view: live_levels::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/meter/clip_lamp.rs"),
            text: "clip adds a lamp that stays lit until it is clicked. PeakStyle::Tick holds the maximum as a line.",
            title: "Clip lamp",
            tsx: include_str!("../../../../examples/meter/clip_lamp.tsx"),
            view: clip_lamp::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/meter/horizontal_with_a_readout.rs"),
            text: "The colour tells the state of a level, so keep its number next to it.",
            title: "Horizontal with a readout",
            tsx: include_str!("../../../../examples/meter/horizontal_with_a_readout.tsx"),
            view: |_, cx| stateless(horizontal_with_a_readout::example, cx),
        },
    ],
    instead: &[
        ("Progress", "How far a task has gone."),
        ("Stat", "One number to read."),
        ("Spectrum", "Level by frequency."),
    ],
    keyboard: &[
        key(&["Tab"], "Focuses the clip lamp, when the meter has one. The meter itself takes no focus."),
        key(&["Enter", "Space"], "Resets the focused clip lamp."),
    ],
    mouse: &[],
    name: "meter",
    playground: Some(playground::view),
    summary: "A segmented level meter, mono or stereo, with a peak marker.",
};
