#[path = "../../../../examples/fader/a_send_level_in_percent.rs"]
mod a_send_level_in_percent;
mod playground;
#[path = "../../../../examples/fader/with_a_meter.rs"]
mod with_a_meter;
#[path = "../../../../examples/fader/your_own_scale.rs"]
mod your_own_scale;

use super::{ApiPart, Doc, Example, api, key, mouse};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Fader",
            note: "Made with Fader::new(id). The app owns the value.",
            rows: &[
                api("value", &["f32"], Some("default_value"), "Current value."),
                api(
                    "default_value",
                    &["f32"],
                    Some("0.0, or min"),
                    "Value a double click returns to.",
                ),
                api(
                    "on_value_change",
                    &["Fn(f32, &mut Window, &mut App)"],
                    None,
                    "Gets the new value.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    Some("\"Volume\""),
                    "Names the slider for screen readers.",
                ),
                api("unit", &["FaderUnit"], Some("FaderUnit::Db"), "Db or Percent."),
                api("min", &["f32"], Some("-60.0, or 0.0"), "Lowest value."),
                api("max", &["f32"], Some("6.0, or 100.0"), "Highest value."),
                api("step", &["f32"], Some("0.5, or 1.0"), "Size of one step."),
                api(
                    "ticks",
                    &["impl IntoIterator<Item = f32>"],
                    None,
                    "Marks between the ends, evenly spaced.",
                ),
                api(
                    "orientation",
                    &["Orientation"],
                    Some("Orientation::Vertical"),
                    "Direction of the track.",
                ),
                api("length", &["f32"], Some("200.0, or 240.0"), "Length of the track in px."),
                api(
                    "meter",
                    &["impl Into<MeterValue>"],
                    None,
                    "Level of a Meter beside the track, in dB.",
                ),
                api(
                    "meter_options",
                    &["Fn(Meter) -> Meter"],
                    None,
                    "Changes that meter. React: meterProps.",
                ),
                api("format", &["Fn(f32) -> SharedString"], None, "Writes the readout."),
                api("show_value", &["bool"], Some("true"), "Shows the readout."),
                api("disabled", &["bool"], Some("false"), "Turns the slider off."),
                api(
                    "compact",
                    &["bool"],
                    Some("false"),
                    "Horizontal only, for a table cell: no scale. Not in React.",
                ),
                api(
                    "dimmed",
                    &["bool"],
                    Some("false"),
                    "Fades it for a muted channel. Not in React.",
                ),
            ],
        },
    ],
    donts: &["Use it for values that are not audio.", "Hide the readout when the exact level matters."],
    dos: &["Give every fader a label that names its channel.", "Use unit percent for a send level."],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/fader/with_a_meter.rs"),
            text: "meter takes a number or a left and right pair, in dB.",
            title: "With a meter",
            tsx: include_str!("../../../../examples/fader/with_a_meter.tsx"),
            view: with_a_meter::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/fader/a_send_level_in_percent.rs"),
            text: "unit percent runs from 0 to 100 and reads 60%.",
            title: "A send level in percent",
            tsx: include_str!("../../../../examples/fader/a_send_level_in_percent.tsx"),
            view: a_send_level_in_percent::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/fader/your_own_scale.rs"),
            text: "max and ticks change the scale, and format writes the readout. The bottom mark stays -inf.",
            title: "Your own scale",
            tsx: include_str!("../../../../examples/fader/your_own_scale.tsx"),
            view: your_own_scale::example,
        },
    ],
    instead: &[
        ("Knob", "A gain or a pan set by feel, in less room."),
        ("InputSlider", "A value that is not audio."),
        ("Meter", "A level that is only shown."),
    ],
    keyboard: &[
        key(&["Tab"], "Focuses the slider."),
        key(&["Up", "Right"], "Raises the value by one step."),
        key(&["Down", "Left"], "Lowers the value by one step."),
        key(&["PageUp", "PageDown"], "Moves ten steps."),
        key(&["Home", "End"], "Goes to the lowest or highest value."),
    ],
    mouse: &[
        mouse(&["Click"], "", "On the track, jumps to that value."),
        mouse(&["Drag"], "", "Moves the cap."),
        mouse(&["Shift+Drag"], "", "Moves ten times slower, for fine control."),
        mouse(&["Double click"], "", "Returns to the default value."),
    ],
    name: "fader",
    playground: Some(playground::view),
    summary: "A volume slider with a square cap, a dB scale and an optional meter.",
};
