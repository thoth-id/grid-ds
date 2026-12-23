#[path = "../../../../examples/sparkline/heights.rs"]
mod heights;
mod playground;
#[path = "../../../../examples/sparkline/with_the_last_value.rs"]
mod with_the_last_value;

use super::{ApiPart, Doc, Example, api, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[ApiPart {
        name: "Sparkline",
        note: "Made with Sparkline::new(id).",
        rows: &[
            api(
                "data",
                &["impl IntoIterator<Item = f64>"],
                None,
                "The numbers, oldest first.",
            ),
            api(
                "format",
                &["Fn(f64) -> SharedString"],
                None,
                "Writes the numbers of the label and of the last value.",
            ),
            api("height", &["f32"], Some("32.0"), "Height in px."),
            api(
                "label",
                &["impl Into<SharedString>"],
                None,
                "Names the line for screen readers.",
            ),
            api(
                "language",
                &["Language"],
                None,
                "Language of grouped numbers. Defaults to the built-in texts.",
            ),
            api(
                "show_last",
                &["bool"],
                Some("false"),
                "Adds a dot on the last point and prints its value.",
            ),
        ],
    }],
    donts: &[
        "Use it to read exact values.",
        "Compare heights between two sparklines: each one has its own scale.",
    ],
    dos: &["Put the current figure next to it as text."],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/sparkline/with_the_last_value.rs"),
            text: "It fills the width of its container. Put the current figure next to it as text.",
            title: "With the last value",
            tsx: include_str!("../../../../examples/sparkline/with_the_last_value.tsx"),
            view: |_, cx| stateless(with_the_last_value::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/sparkline/heights.rs"),
            text: "The default is 32px. Change height to fit a metric card or a table row.",
            title: "Heights",
            tsx: include_str!("../../../../examples/sparkline/heights.tsx"),
            view: |_, cx| stateless(heights::example, cx),
        },
    ],
    instead: &[
        ("LineChart", "To read exact values over time."),
        ("BarChart", "To compare amounts."),
    ],
    keyboard: &[],
    mouse: &[],
    name: "sparkline",
    playground: Some(playground::view),
    summary: "A small trend line with no axes, for a metric card or a table row.",
};
