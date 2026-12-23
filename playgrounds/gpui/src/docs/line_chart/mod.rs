#[path = "../../../../examples/line_chart/numbers_on_the_x_axis.rs"]
mod numbers_on_the_x_axis;
#[path = "../../../../examples/line_chart/one_series.rs"]
mod one_series;
mod playground;
#[path = "../../../../examples/line_chart/two_series.rs"]
mod two_series;
#[path = "../../../../examples/line_chart/with_a_threshold.rs"]
mod with_a_threshold;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "LineChart",
            note: "Made with LineChart::new(id).",
            rows: &[
                api(
                    "axis_format",
                    &["Fn(f64) -> SharedString"],
                    None,
                    "Shortens the ticks of the value axis.",
                ),
                api(
                    "format",
                    &["Fn(f64) -> SharedString"],
                    None,
                    "Writes values. Default: grouped by language.",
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
                    "Language of numbers and dates. Default: the one of the built-in texts.",
                ),
                api(
                    "on_active_change",
                    &["Fn(Option<usize>, &mut Window, &mut App)"],
                    None,
                    "Runs when the popover opens on another point or closes. GPUI only.",
                ),
                api(
                    "series",
                    &["impl IntoIterator<Item = LineSeries>"],
                    None,
                    "The lines.",
                ),
                api(
                    "thresholds",
                    &["impl IntoIterator<Item = ChartThreshold>"],
                    None,
                    "Dashed lines for a goal or a limit.",
                ),
                api(
                    "x_format",
                    &["Fn(f64, bool) -> SharedString"],
                    None,
                    "Writes x values. The flag is true in the popover and the readout.",
                ),
                api(
                    "y_max",
                    &["f64"],
                    None,
                    "Widens the range of the value axis.",
                ),
                api(
                    "y_min",
                    &["f64"],
                    None,
                    "Widens the range of the value axis.",
                ),
            ],
        },
        ApiPart {
            name: "LineSeries and LinePoint",
            note: "Made with LineSeries::new(name, points).",
            rows: &[
                api(
                    "new",
                    &["f64, f64"],
                    None,
                    "LinePoint::new(x, y): a point on a number.",
                ),
                api(
                    "on",
                    &["&str, f64"],
                    None,
                    "LinePoint::on(date, y): a point on an ISO date.",
                ),
            ],
        },
        ApiPart {
            name: "ChartThreshold",
            note: "Made with ChartThreshold::new(value).",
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
    donts: &["Fill under the line.", "Use a status colour for a series. Use a threshold."],
    dos: &["Keep two or three series at most.", "Put the unit in the format.", "Set a label."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/line_chart/one_series.rs"),
            text: "Hover a point, or Tab in and use the arrow keys, to read its value.",
            title: "One series",
            tsx: include_str!("../../../../examples/line_chart/one_series.tsx"),
            view: |_, cx| stateless(one_series::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/line_chart/two_series.rs"),
            text: "The second line is dashed, and a legend names both.",
            title: "Two series",
            tsx: include_str!("../../../../examples/line_chart/two_series.tsx"),
            view: |_, cx| stateless(two_series::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/line_chart/with_a_threshold.rs"),
            text: "A threshold draws a dashed line with its label. Status colours are used only here.",
            title: "With a threshold",
            tsx: include_str!("../../../../examples/line_chart/with_a_threshold.tsx"),
            view: |_, cx| stateless(with_a_threshold::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/line_chart/numbers_on_the_x_axis.rs"),
            text: "Numbers get round ticks. Format the values, the axis and x.",
            title: "Numbers on the x axis",
            tsx: include_str!("../../../../examples/line_chart/numbers_on_the_x_axis.tsx"),
            view: |_, cx| stateless(numbers_on_the_x_axis::example, cx),
        },
    ],
    instead: &[
        ("BarChart", "To compare amounts across categories."),
        ("Sparkline", "A trend inside a card or a row."),
        ("Stat", "One number and its change."),
        ("Table", "People need the exact values."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves into the chart, on one point."),
        key(&["Right", "Down"], "Moves to the next point."),
        key(&["Left", "Up"], "Moves to the previous point."),
        key(&["Home"], "Moves to the first point."),
        key(&["End"], "Moves to the last point."),
        key(&["Esc"], "Hides the popover."),
    ],
    mouse: &[],
    name: "line_chart",
    playground: Some(playground::view),
    summary: "Lines for change over time. It fills the width of its container.",
};
