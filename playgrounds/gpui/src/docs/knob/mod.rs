#[path = "../../../../examples/knob/gain_and_pan.rs"]
mod gain_and_pan;
#[path = "../../../../examples/knob/inline_in_a_row.rs"]
mod inline_in_a_row;
mod playground;
#[path = "../../../../examples/knob/sizes.rs"]
mod sizes;

use super::{ApiPart, Doc, Example, api, key, mouse};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Knob",
            note: "Made with Knob::new(id). The app owns the value.",
            rows: &[
                api("value", &["f32"], Some("0.0"), "Current value."),
                api(
                    "default_value",
                    &["f32"],
                    Some("min, or 0 when bipolar"),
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
                    None,
                    "Text under the knob. It also names it.",
                ),
                api(
                    "aria_label",
                    &["impl Into<SharedString>"],
                    None,
                    "Names the knob only when there is no label. In React it replaces the label.",
                ),
                api("min", &["f32"], Some("0.0"), "Lowest value."),
                api("max", &["f32"], Some("100.0"), "Highest value."),
                api("step", &["f32"], Some("1.0"), "Size of one step."),
                api(
                    "bipolar",
                    &["bool"],
                    Some("false"),
                    "Fills from the centre. Needs min below 0 and max above 0.",
                ),
                api("format", &["Fn(f32) -> SharedString"], None, "Writes the value."),
                api("show_value", &["bool"], Some("true"), "Shows the value."),
                api("size", &["KnobSize"], Some("KnobSize::Md"), "Sm, Md or Lg."),
                api("layout", &["KnobLayout"], Some("KnobLayout::Stack"), "Stack or Inline."),
                api("disabled", &["bool"], Some("false"), "Turns the knob off."),
            ],
        },
    ],
    donts: &["Use it when people need to type an exact value.", "Show a knob with no name."],
    dos: &["Use it for settings tweaked by feel, such as gain and pan.", "Format the value with its unit."],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/knob/gain_and_pan.rs"),
            text: "bipolar fills the arc from the centre. format writes the value.",
            title: "Gain and pan",
            tsx: include_str!("../../../../examples/knob/gain_and_pan.tsx"),
            view: gain_and_pan::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/knob/sizes.rs"),
            text: "sm, md and lg.",
            title: "Sizes",
            tsx: include_str!("../../../../examples/knob/sizes.tsx"),
            view: sizes::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/knob/inline_in_a_row.rs"),
            text: "layout inline puts the value beside the dial. Name the knob when it has no label.",
            title: "Inline in a row",
            tsx: include_str!("../../../../examples/knob/inline_in_a_row.tsx"),
            view: inline_in_a_row::example,
        },
    ],
    instead: &[
        ("Fader", "A volume, with a scale in dB."),
        ("InputSlider", "A value that is not audio, on a straight track."),
        ("InputNumber", "An exact value that is typed."),
    ],
    keyboard: &[
        key(&["Tab"], "Focuses the knob."),
        key(&["Up", "Right"], "Raises the value by one step."),
        key(&["Down", "Left"], "Lowers the value by one step."),
        key(&["PageUp", "PageDown"], "Moves ten steps."),
        key(&["Home", "End"], "Goes to the lowest or highest value."),
    ],
    mouse: &[
        mouse(&["Drag"], "", "Up raises and down lowers."),
        mouse(&["Shift+Drag"], "", "Moves ten times slower, for fine control."),
        mouse(&["Scroll up", "Scroll down"], "", "While focused, raises or lowers by five steps."),
        mouse(&["Shift+Scroll"], "", "Moves by one step instead of five."),
        mouse(&["Double click"], "", "Returns to the default value."),
    ],
    name: "knob",
    playground: Some(playground::view),
    summary: "A rotary control for gain, pan and other settings set by feel.",
};
