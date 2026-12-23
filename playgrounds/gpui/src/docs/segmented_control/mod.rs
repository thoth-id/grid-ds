#[path = "../../../../examples/segmented_control/disabled_option.rs"]
mod disabled_option;
#[path = "../../../../examples/segmented_control/filter_by_period.rs"]
mod filter_by_period;
mod playground;
#[path = "../../../../examples/segmented_control/switch_a_view.rs"]
mod switch_a_view;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "SegmentedControl",
            note: "Made with SegmentedControl::new(id). It has no default value: the app owns the choice.",
            rows: &[
                api(
                    "items",
                    &["impl IntoIterator<Item = SegmentedControlItem>"],
                    None,
                    "The options, in order.",
                ),
                api(
                    "value",
                    &["impl Into<SharedString>"],
                    None,
                    "The chosen option. Your view keeps it.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Names the control for screen readers.",
                ),
                api(
                    "on_value_change",
                    &["Fn(&SharedString, &mut Window, &mut App)"],
                    None,
                    "Runs with the chosen value.",
                ),
            ],
        },
        ApiPart {
            name: "SegmentedControlItem",
            note: "Made with SegmentedControlItem::new(value, label).",
            rows: &[
                api(
                    "disabled",
                    &["bool"],
                    Some("false"),
                    "Dims the option and ignores it.",
                ),
            ],
        },
    ],
    donts: &[
        "Use it to navigate between pages.",
        "Put more than 5 options in it.",
    ],
    dos: &[
        "Keep the labels short, one or two words.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/segmented_control/switch_a_view.rs"),
            text: "The choice applies at once, with no button to confirm it.",
            title: "Switch a view",
            tsx: include_str!("../../../../examples/segmented_control/switch_a_view.tsx"),
            view: switch_a_view::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/segmented_control/filter_by_period.rs"),
            text: "Works for filters with a few short values.",
            title: "Filter by period",
            tsx: include_str!("../../../../examples/segmented_control/filter_by_period.tsx"),
            view: filter_by_period::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/segmented_control/disabled_option.rs"),
            text: "A disabled option stays visible and the arrow keys skip it.",
            title: "Disabled option",
            tsx: include_str!("../../../../examples/segmented_control/disabled_option.tsx"),
            view: disabled_option::example,
        },
    ],
    instead: &[
        ("Tabs", "Sections of a page."),
        ("ToggleGroup", "Filters where several can be on."),
        ("InputSelect", "More than 5 options."),
    ],
    keyboard: &[
        key(&["Right", "Down"], "Chooses the next option."),
        key(&["Left", "Up"], "Chooses the previous option."),
        key(&["Home"], "Chooses the first option."),
        key(&["End"], "Chooses the last option."),
        key(&["Tab"], "Leaves the control."),
    ],
    mouse: &[],
    name: "segmented_control",
    playground: Some(playground::view),
    summary: "Joined row of 2 to 5 exclusive options that switch a view at once.",
};
