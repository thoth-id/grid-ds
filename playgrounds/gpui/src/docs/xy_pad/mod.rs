#[path = "../../../../examples/xy_pad/pan_and_reverb_send.rs"]
mod pan_and_reverb_send;
mod playground;
#[path = "../../../../examples/xy_pad/your_own_axes.rs"]
mod your_own_axes;

use super::{ApiPart, Doc, Example, api, key, mouse};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "XyPad",
            note: "Made with XyPad::new(id). The app owns the value.",
            rows: &[
                api("value", &["XyValue"], Some("default_value"), "Current point."),
                api(
                    "default_value",
                    &["XyValue"],
                    Some("0 (kept inside the x range), y_min"),
                    "Where a reset goes.",
                ),
                api(
                    "on_value_change",
                    &["Fn(XyValue, &mut Window, &mut App)"],
                    None,
                    "Gets the new point.",
                ),
                api("x_min", &["f32"], Some("-100.0"), "Left end."),
                api("x_max", &["f32"], Some("100.0"), "Right end."),
                api("y_min", &["f32"], Some("0.0"), "Bottom end."),
                api("y_max", &["f32"], Some("100.0"), "Top end."),
                api("step", &["f32"], Some("1.0"), "One step, on both axes."),
                api("big_step", &["f32"], Some("10 steps"), "Step with Shift."),
                api("x_label", &["impl Into<SharedString>"], Some("\"Pan\""), "Name of x."),
                api("y_label", &["impl Into<SharedString>"], Some("\"Send\""), "Name of y."),
                api(
                    "format_x",
                    &["Fn(f32) -> SharedString"],
                    None,
                    "Writes x. A range of -100 to 100 reads L30, C, R25.",
                ),
                api("format_y", &["Fn(f32) -> SharedString"], Some("percent"), "Writes y."),
                api("size", &["f32"], Some("200.0"), "Side of the pad in px."),
                api("show_value", &["bool"], Some("true"), "Shows both values under the pad."),
                api("label", &["impl Into<SharedString>"], None, "Names the control."),
                api("disabled", &["bool"], Some("false"), "Turns it off."),
            ],
        },
        ApiPart {
            name: "XyValue",
            note: "A struct with two public fields.",
            rows: &[
                api("x", &["f32"], None, "Value across."),
                api("y", &["f32"], None, "Value up."),
            ],
        },
    ],
    donts: &["Use it for a single value.", "Give the two axes ranges that need different steps."],
    dos: &["Use it when two values are tweaked together.", "Name both axes."],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/xy_pad/pan_and_reverb_send.rs"),
            text: "x from -100 to 100 reads as a pan, and y as a percentage.",
            title: "Pan and reverb send",
            tsx: include_str!("../../../../examples/xy_pad/pan_and_reverb_send.tsx"),
            view: pan_and_reverb_send::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/xy_pad/your_own_axes.rs"),
            text: "Ranges, names and readouts. step is shared by both axes.",
            title: "Your own axes",
            tsx: include_str!("../../../../examples/xy_pad/your_own_axes.tsx"),
            view: your_own_axes::example,
        },
    ],
    instead: &[
        ("Knob", "A single value."),
        ("Fader", "A single volume."),
        ("InputSlider", "A value that is not audio."),
    ],
    keyboard: &[
        key(&["Tab"], "Focuses the pad."),
        key(&["Left", "Right"], "Moves x by one step."),
        key(&["Up", "Down"], "Moves y by one step."),
        key(&["Shift+Left", "Shift+Right", "Shift+Up", "Shift+Down"], "Moves by the big step."),
        key(&["Home"], "Returns to the default point."),
    ],
    mouse: &[
        mouse(&["Drag"], "", "Moves the handle to the pointer."),
        mouse(&["Double click"], "", "Returns to the default point."),
    ],
    name: "xy_pad",
    playground: Some(playground::view),
    summary: "A square control for two values at once, such as pan and reverb send.",
};
