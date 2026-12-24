#[path = "../../../../examples/stat/a_row_of_metrics.rs"]
mod a_row_of_metrics;
#[path = "../../../../examples/stat/good_and_bad_directions.rs"]
mod good_and_bad_directions;
#[path = "../../../../examples/stat/neither_good_nor_bad.rs"]
mod neither_good_nor_bad;
mod playground;
#[path = "../../../../examples/stat/with_a_sparkline.rs"]
mod with_a_sparkline;

use super::{ApiPart, Doc, Example, api, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Stat",
            note: "Made with Stat::new(label, value). Give each one in a view its own label.",
            rows: &[
                api(
                    "caption",
                    &["impl Into<SharedString>"],
                    None,
                    "Context next to the change, such as \"vs. last 30 days\".",
                ),
                api(
                    "delta",
                    &["impl Into<SharedString>"],
                    None,
                    "The change, such as \"+12.4%\".",
                ),
                api(
                    "good",
                    &["StatGood"],
                    Some("StatGood::Up"),
                    "Which direction is good.",
                ),
                api(
                    "sparkline",
                    &["impl IntoElement"],
                    None,
                    "A small chart under the figures.",
                ),
                api(
                    "tone",
                    &["Tone"],
                    None,
                    "Replaces the colour that follows trend and good.",
                ),
                api(
                    "trend",
                    &["StatTrend"],
                    Some("StatTrend::Flat"),
                    "Sets the arrow and the word read before the change.",
                ),
            ],
        },
    ],
    donts: &["Use a status colour for a change that is neither good nor bad."],
    dos: &["Keep labels short and values formatted for the locale."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/stat/a_row_of_metrics.rs"),
            text: "Put several in a Group with GroupLayout::Grid.",
            title: "A row of metrics",
            tsx: include_str!("../../../../examples/stat/a_row_of_metrics.tsx"),
            view: |_, cx| stateless(a_row_of_metrics::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/stat/good_and_bad_directions.rs"),
            text: "The colour says good or bad, not up or down. Set good to down when a fall is good.",
            title: "Good and bad directions",
            tsx: include_str!("../../../../examples/stat/good_and_bad_directions.tsx"),
            view: |_, cx| stateless(good_and_bad_directions::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/stat/with_a_sparkline.rs"),
            text: "A small trend under the figures.",
            title: "With a sparkline",
            tsx: include_str!("../../../../examples/stat/with_a_sparkline.tsx"),
            view: |_, cx| stateless(with_a_sparkline::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/stat/neither_good_nor_bad.rs"),
            text: "A neutral tone keeps the arrow and drops the status colour.",
            title: "Neither good nor bad",
            tsx: include_str!("../../../../examples/stat/neither_good_nor_bad.tsx"),
            view: |_, cx| stateless(neither_good_nor_bad::example, cx),
        },
    ],
    instead: &[
        ("DataList", "Label and value pairs of one record."),
        ("LineChart", "Change over time with exact values."),
        ("Progress", "How far a task or a quota is."),
    ],
    keyboard: &[],
    mouse: &[],
    name: "stat",
    playground: Some(playground::view),
    summary: "A metric: a label, a value and, under it, the change and its context.",
};
