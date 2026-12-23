#[path = "../../../../examples/bar_chart/grouped_series.rs"]
mod grouped_series;
#[path = "../../../../examples/bar_chart/horizontal.rs"]
mod horizontal;
#[path = "../../../../examples/bar_chart/one_series.rs"]
mod one_series;
mod playground;
#[path = "../../../../examples/bar_chart/with_a_goal.rs"]
mod with_a_goal;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "BarChart",
            note: "Made with BarChart::new(id).",
            rows: &[
                api(
                    "axis_format",
                    &["Fn(f64) -> SharedString"],
                    None,
                    "Shortens the ticks of the value axis.",
                ),
                api(
                    "categories",
                    &["impl IntoIterator<Item = impl Into<SharedString>>"],
                    None,
                    "One label per group of bars.",
                ),
                api(
                    "data",
                    &["impl IntoIterator<Item = f64>"],
                    None,
                    "The values of a single series.",
                ),
                api(
                    "format",
                    &["Fn(f64) -> SharedString"],
                    None,
                    "Writes values in the popover and the screen reader readout. Default: grouped by language.",
                ),
                api(
                    "height",
                    &["f32"],
                    Some("240.0"),
                    "Height in px. The width follows the container.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Names the chart for screen readers. Always set it.",
                ),
                api(
                    "language",
                    &["Language"],
                    None,
                    "Language of grouped numbers. Default: the one of the built-in texts.",
                ),
                api(
                    "name",
                    &["impl Into<SharedString>"],
                    None,
                    "Names the single series. Default \"Value\".",
                ),
                api(
                    "on_active_change",
                    &["Fn(Option<usize>, &mut Window, &mut App)"],
                    None,
                    "Runs when the popover opens on another category or closes. GPUI only.",
                ),
                api(
                    "orientation",
                    &["Orientation"],
                    Some("Orientation::Vertical"),
                    "Use horizontal for long category names.",
                ),
                api(
                    "series",
                    &["impl IntoIterator<Item = BarSeries>"],
                    None,
                    "Several series, drawn as grouped bars. It replaces data.",
                ),
                api(
                    "thresholds",
                    &["impl IntoIterator<Item = ChartThreshold>"],
                    None,
                    "Dashed lines for a goal or a limit.",
                ),
            ],
        },
        ApiPart {
            name: "ChartThreshold",
            note: "Made with ChartThreshold::new(value). BarSeries is made with BarSeries::new(name, data).",
            rows: &[
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Written next to the line. Default: the value.",
                ),
                api(
                    "tone",
                    &["ThresholdTone"],
                    Some("ThresholdTone::Danger"),
                    "The colour of the line.",
                ),
            ],
        },
    ],
    donts: &[
        "Use more than three series.",
        "Colour bars by status. Draw a goal as a threshold.",
    ],
    dos: &["Sort categories by time, then by rank.", "Set a label."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/bar_chart/one_series.rs"),
            text: "Hover a month, or Tab in and use the arrow keys, to read its value.",
            title: "One series",
            tsx: include_str!("../../../../examples/bar_chart/one_series.tsx"),
            view: |_, cx| stateless(one_series::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/bar_chart/grouped_series.rs"),
            text: "A legend names the series when there is more than one.",
            title: "Grouped series",
            tsx: include_str!("../../../../examples/bar_chart/grouped_series.tsx"),
            view: |_, cx| stateless(grouped_series::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/bar_chart/horizontal.rs"),
            text: "Long category names read better beside horizontal bars.",
            title: "Horizontal",
            tsx: include_str!("../../../../examples/bar_chart/horizontal.tsx"),
            view: |_, cx| stateless(horizontal::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/bar_chart/with_a_goal.rs"),
            text: "A threshold draws a dashed line with its label.",
            title: "With a goal",
            tsx: include_str!("../../../../examples/bar_chart/with_a_goal.tsx"),
            view: |_, cx| stateless(with_a_goal::example, cx),
        },
    ],
    instead: &[
        ("LineChart", "Change over time."),
        ("Sparkline", "A trend inside a card or a row."),
        ("Stat", "One number and its change."),
        ("Table", "People need the exact values."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves into the chart."),
        key(&["Right", "Down"], "Moves to the next bar."),
        key(&["Left", "Up"], "Moves to the previous bar."),
        key(&["Home"], "Moves to the first bar."),
        key(&["End"], "Moves to the last bar."),
        key(&["Esc"], "Hides the popover."),
    ],
    mouse: &[],
    name: "bar_chart",
    playground: Some(playground::view),
    summary: "Bars for comparing amounts across categories. It fills the width of its container and bars start at zero.",
};
