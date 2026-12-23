#[path = "../../../../examples/input_checkbox/a_group_of_options.rs"]
mod a_group_of_options;
#[path = "../../../../examples/input_checkbox/a_single_box.rs"]
mod a_single_box;
#[path = "../../../../examples/input_checkbox/cells_with_descriptions.rs"]
mod cells_with_descriptions;
#[path = "../../../../examples/input_checkbox/locked_and_disabled.rs"]
mod locked_and_disabled;
mod playground;
#[path = "../../../../examples/input_checkbox/select_all.rs"]
mod select_all;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "InputCheckbox",
            note: "Made with InputCheckbox::new(id). There is no hint, error or visible group label: put a group inside a Field. options turns it into a group.",
            rows: &[
                api(
                    "checked",
                    &["bool"],
                    Some("false"),
                    "Checks a single box.",
                ),
                api(
                    "disabled",
                    &["bool"],
                    Some("false"),
                    "Faded and not clickable.",
                ),
                api(
                    "indeterminate",
                    &["bool"],
                    Some("false"),
                    "Shows the dash. It wins over checked.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Text next to the box. With options it only names the group.",
                ),
                api(
                    "layout",
                    &["CheckLayout"],
                    Some("CheckLayout::List"),
                    "List or joined cells, for a group.",
                ),
                api(
                    "locked",
                    &["bool"],
                    Some("false"),
                    "Keeps focus and the value, and ignores clicks and keys.",
                ),
                api(
                    "min_width",
                    &["Pixels"],
                    Some("px(180.0)"),
                    "Cell width before the cells wrap.",
                ),
                api(
                    "on_checked_change",
                    &["Fn(bool, &mut Window, &mut App)"],
                    None,
                    "Runs when a single box changes.",
                ),
                api(
                    "on_value_change",
                    &["Fn(&[SharedString], &mut Window, &mut App)"],
                    None,
                    "Runs with every checked value of a group.",
                ),
                api(
                    "options",
                    &["impl IntoIterator<Item = InputCheckboxOption>"],
                    None,
                    "Makes it a group, one box per option.",
                ),
                api(
                    "value",
                    &["impl IntoIterator<Item = impl Into<SharedString>>"],
                    None,
                    "The checked values of a group.",
                ),
            ],
        },
        ApiPart {
            name: "InputCheckboxOption",
            note: "Made with InputCheckboxOption::new(value, label).",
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
                    "Shown, but it cannot be checked.",
                ),
            ],
        },
    ],
    donts: &[
        "Use it for a setting that applies at once.",
    ],
    dos: &[
        "Use it for options that take effect on save.",
        "Use a group with cells when each option needs a line of explanation.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_checkbox/a_single_box.rs"),
            text: "One on or off choice that takes effect on save.",
            title: "A single box",
            tsx: include_str!("../../../../examples/input_checkbox/a_single_box.tsx"),
            view: a_single_box::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_checkbox/select_all.rs"),
            text: "The parent shows a dash while only some of the boxes are checked.",
            title: "Select all",
            tsx: include_str!("../../../../examples/input_checkbox/select_all.tsx"),
            view: select_all::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_checkbox/a_group_of_options.rs"),
            text: "With options, it is a group for several choices.",
            title: "A group of options",
            tsx: include_str!("../../../../examples/input_checkbox/a_group_of_options.tsx"),
            view: a_group_of_options::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_checkbox/cells_with_descriptions.rs"),
            text: "Use cells when each option needs a line of explanation.",
            title: "Cells with descriptions",
            tsx: include_str!("../../../../examples/input_checkbox/cells_with_descriptions.tsx"),
            view: cells_with_descriptions::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_checkbox/locked_and_disabled.rs"),
            text: "A locked box keeps focus and its value. A disabled one is faded.",
            title: "Locked and disabled",
            tsx: include_str!("../../../../examples/input_checkbox/locked_and_disabled.tsx"),
            view: locked_and_disabled::example,
        },
    ],
    instead: &[
        ("InputSwitch", "A setting that applies at once."),
        ("InputRadio", "One choice from a few options."),
        ("ToggleGroup", "Filters in a toolbar."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves focus to the box."),
        key(&["Enter", "Space"], "Checks or unchecks it."),
    ],
    mouse: &[],
    name: "input_checkbox",
    playground: Some(playground::view),
    summary: "A square box for an on or off choice, or a group of boxes for several choices.",
};
