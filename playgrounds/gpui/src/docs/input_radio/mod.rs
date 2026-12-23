#[path = "../../../../examples/input_radio/a_disabled_option.rs"]
mod a_disabled_option;
#[path = "../../../../examples/input_radio/a_short_list.rs"]
mod a_short_list;
#[path = "../../../../examples/input_radio/cells_with_descriptions.rs"]
mod cells_with_descriptions;
#[path = "../../../../examples/input_radio/in_a_row.rs"]
mod in_a_row;
#[path = "../../../../examples/input_radio/locked_and_disabled.rs"]
mod locked_and_disabled;
mod playground;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "InputRadio",
            note: "Made with InputRadio::new(id). There is no hint or error, and label only names the group for screen readers: put it inside a Field.",
            rows: &[
                api(
                    "disabled",
                    &["bool"],
                    Some("false"),
                    "Faded and not clickable.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Names the group for screen readers.",
                ),
                api(
                    "layout",
                    &["CheckLayout"],
                    Some("CheckLayout::List"),
                    "List or joined cells.",
                ),
                api(
                    "locked",
                    &["bool"],
                    Some("false"),
                    "Keeps focus and the choice, and ignores clicks and keys.",
                ),
                api(
                    "min_width",
                    &["Pixels"],
                    Some("px(180.0)"),
                    "Cell width before the cells wrap.",
                ),
                api(
                    "on_value_change",
                    &["Fn(&SharedString, &mut Window, &mut App)"],
                    None,
                    "Runs with the chosen value.",
                ),
                api(
                    "options",
                    &["impl IntoIterator<Item = InputRadioOption>"],
                    None,
                    "The choices.",
                ),
                api(
                    "orientation",
                    &["Axis"],
                    Some("Axis::Vertical"),
                    "Direction of the list layout.",
                ),
                api(
                    "value",
                    &["impl Into<SharedString>"],
                    None,
                    "The chosen value. Leave it out when none is chosen.",
                ),
            ],
        },
        ApiPart {
            name: "InputRadioOption",
            note: "Made with InputRadioOption::new(value, label).",
            rows: &[
                api(
                    "description",
                    &["impl Into<SharedString>"],
                    None,
                    "A short line under the label.",
                ),
                api(
                    "disabled",
                    &["bool"],
                    Some("false"),
                    "Shown, but it cannot be chosen.",
                ),
            ],
        },
    ],
    donts: &[
        "Use it for more than five options.",
    ],
    dos: &[
        "Pick a sensible default.",
        "Use cells when each option needs a line of explanation.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_radio/a_short_list.rs"),
            text: "Two to five options that stay visible.",
            title: "A short list",
            tsx: include_str!("../../../../examples/input_radio/a_short_list.tsx"),
            view: a_short_list::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_radio/in_a_row.rs"),
            text: "Short options can sit side by side.",
            title: "In a row",
            tsx: include_str!("../../../../examples/input_radio/in_a_row.tsx"),
            view: in_a_row::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_radio/cells_with_descriptions.rs"),
            text: "Use cells when each option needs a line of explanation.",
            title: "Cells with descriptions",
            tsx: include_str!("../../../../examples/input_radio/cells_with_descriptions.tsx"),
            view: cells_with_descriptions::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_radio/a_disabled_option.rs"),
            text: "A disabled option is shown, but it cannot be chosen.",
            title: "A disabled option",
            tsx: include_str!("../../../../examples/input_radio/a_disabled_option.tsx"),
            view: a_disabled_option::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_radio/locked_and_disabled.rs"),
            text: "A locked group keeps focus and its choice. A disabled one is faded.",
            title: "Locked and disabled",
            tsx: include_str!("../../../../examples/input_radio/locked_and_disabled.tsx"),
            view: locked_and_disabled::example,
        },
    ],
    instead: &[
        ("InputSelect", "More than five options, up to about 12."),
        ("SegmentedControl", "Switching the view of a page."),
        ("InputCheckbox", "Several choices."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves focus into and out of the group."),
        key(&["Up", "Down", "Left", "Right"], "Moves between options and chooses."),
        key(&["Home", "End"], "Moves to the first or last option and chooses it."),
        key(&["Enter", "Space"], "Chooses the focused option."),
    ],
    mouse: &[],
    name: "input_radio",
    playground: Some(playground::view),
    summary: "One choice from two to five visible options. Round, which tells it apart from a checkbox.",
};
