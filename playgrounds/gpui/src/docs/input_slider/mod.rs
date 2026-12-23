#[path = "../../../../examples/input_slider/a_range_with_a_format.rs"]
mod a_range_with_a_format;
#[path = "../../../../examples/input_slider/a_value.rs"]
mod a_value;
#[path = "../../../../examples/input_slider/error_locked_and_disabled.rs"]
mod error_locked_and_disabled;
mod playground;
#[path = "../../../../examples/input_slider/without_the_number.rs"]
mod without_the_number;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[ApiPart {
        name: "InputSlider",
        note: "Made with InputSlider::new(id). The app owns the value. Put it in a Field for a \
               hint or an error.",
        rows: &[
            api("value", &["f32"], Some("0.0"), "The value shown."),
            api(
                "on_value_change",
                &["Fn(f32, &mut Window, &mut App)"],
                None,
                "Runs while the thumb moves.",
            ),
            api(
                "label",
                &["impl Into<SharedString>"],
                None,
                "Drawn above the track. Also names the slider.",
            ),
            api(
                "format",
                &["Fn(f32) -> SharedString"],
                None,
                "Changes how the value is shown and read out.",
            ),
            api("min", &["f32"], Some("0.0"), "Lowest value."),
            api("max", &["f32"], Some("100.0"), "Highest value."),
            api(
                "step",
                &["f32"],
                Some("1.0"),
                "How much one arrow key press moves the value.",
            ),
            api(
                "show_value",
                &["bool"],
                Some("true"),
                "Shows the value above the track, on the right.",
            ),
            api(
                "locked",
                &["bool"],
                Some("false"),
                "The value cannot change, but the slider keeps focus.",
            ),
            api(
                "disabled",
                &["bool"],
                Some("false"),
                "Faded and not focusable.",
            ),
        ],
    }],
    donts: &["Use it for exact numbers; use InputNumber."],
    dos: &[
        "Use it where an approximate value is fine.",
        "Name it with label.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_slider/a_value.rs"),
            text: "The label and the number sit above the track.",
            title: "A value",
            tsx: include_str!("../../../../examples/input_slider/a_value.tsx"),
            view: a_value::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_slider/a_range_with_a_format.rs"),
            text: "min, max and step set the range, and format writes the number.",
            title: "A range with a format",
            tsx: include_str!("../../../../examples/input_slider/a_range_with_a_format.tsx"),
            view: a_range_with_a_format::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_slider/without_the_number.rs"),
            text: "For a value that is felt more than read.",
            title: "Without the number",
            tsx: include_str!("../../../../examples/input_slider/without_the_number.tsx"),
            view: without_the_number::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_slider/error_locked_and_disabled.rs"),
            text: "A locked slider ignores drags, clicks and keys, but keeps focus.",
            title: "Error, locked and disabled",
            tsx: include_str!("../../../../examples/input_slider/error_locked_and_disabled.tsx"),
            view: error_locked_and_disabled::example,
        },
    ],
    instead: &[
        ("InputNumber", "An exact number."),
        ("Progress", "A value the person only reads."),
        ("SegmentedControl", "A few named steps."),
    ],
    keyboard: &[
        key(&["Left", "Down"], "Lowers the value by one step."),
        key(&["Right", "Up"], "Raises the value by one step."),
        key(&["PageUp", "PageDown"], "Moves by ten steps."),
        key(&["Home", "End"], "Goes to the lowest or highest value."),
    ],
    mouse: &[],
    name: "input_slider",
    playground: Some(playground::view),
    summary: "A square thumb on a filled track, for an approximate value.",
};
