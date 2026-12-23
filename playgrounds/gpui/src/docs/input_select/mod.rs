#[path = "../../../../examples/input_select/a_list_of_plans.rs"]
mod a_list_of_plans;
#[path = "../../../../examples/input_select/controlled_value.rs"]
mod controlled_value;
#[path = "../../../../examples/input_select/disabled_options.rs"]
mod disabled_options;
#[path = "../../../../examples/input_select/error_locked_and_disabled.rs"]
mod error_locked_and_disabled;
mod playground;
#[path = "../../../../examples/input_select/groups_descriptions_and_icons.rs"]
mod groups_descriptions_and_icons;
#[path = "../../../../examples/input_select/prefix_and_hint.rs"]
mod prefix_and_hint;
#[path = "../../../../examples/input_select/sizes.rs"]
mod sizes;

use super::{ApiPart, Doc, Example, api, field_rows, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "InputSelect",
            note: "Made with InputSelect::new(id, options). The app keeps the value. Has no native variant.",
            rows: &[
                field_rows::ARIA_LABEL,
                field_rows::DEFAULT_OPEN,
                field_rows::DISABLED,
                field_rows::ERROR,
                field_rows::HANDLE,
                field_rows::HINT,
                field_rows::LABEL,
                field_rows::LOCKED,
                field_rows::ON_CLOSE,
                field_rows::ON_OPEN,
                api(
                    "on_value_change",
                    &["Fn(&SharedString, &mut Window, &mut App)"],
                    None,
                    "Runs with the value the user chose.",
                ),
                field_rows::OPEN,
                field_rows::PLACEHOLDER,
                field_rows::PREFIX,
                field_rows::RENDER_OPTION,
                field_rows::RENDER_VALUE,
                field_rows::REQUIRED,
                field_rows::SIZE,
                field_rows::SUFFIX,
                api(
                    "value",
                    &["Option<impl Into<SharedString>>"],
                    Some("None"),
                    "The chosen option.",
                ),
            ],
        },
        ApiPart {
            name: "InputOption",
            note: "Made with InputOption::new(value, label).",
            rows: &[
                field_rows::OPTION_DESCRIPTION,
                api(
                    "disabled",
                    &["bool"],
                    Some("false"),
                    "Shown, but it cannot be chosen.",
                ),
                field_rows::OPTION_GROUP,
                field_rows::OPTION_ICON,
                field_rows::OPTION_KEYWORDS,
            ],
        },
    ],
    donts: &[
        "Use it for two or three options.",
        "Use it for more than about 12 options.",
    ],
    dos: &[
        "Keep the labels of the options short.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_select/a_list_of_plans.rs"),
            text: "Up to about 12 options. Past that, use a combobox.",
            title: "A list of plans",
            tsx: include_str!("../../../../examples/input_select/a_list_of_plans.tsx"),
            view: a_list_of_plans::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_select/disabled_options.rs"),
            text: "A disabled option is shown, but it cannot be chosen.",
            title: "Disabled options",
            tsx: include_str!("../../../../examples/input_select/disabled_options.tsx"),
            view: disabled_options::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_select/controlled_value.rs"),
            text: "The app keeps the value and can show it elsewhere.",
            title: "Controlled value",
            tsx: include_str!("../../../../examples/input_select/controlled_value.tsx"),
            view: controlled_value::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_select/prefix_and_hint.rs"),
            text: "A prefix joins text to the box. The hint sits under it.",
            title: "Prefix and hint",
            tsx: include_str!("../../../../examples/input_select/prefix_and_hint.tsx"),
            view: prefix_and_hint::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_select/error_locked_and_disabled.rs"),
            text: "An error replaces the hint. A locked list never opens.",
            title: "Error, locked and disabled",
            tsx: include_str!("../../../../examples/input_select/error_locked_and_disabled.tsx"),
            view: error_locked_and_disabled::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_select/sizes.rs"),
            text: "Leave size out to follow the density.",
            title: "Sizes",
            tsx: include_str!("../../../../examples/input_select/sizes.tsx"),
            view: sizes::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_select/groups_descriptions_and_icons.rs"),
            text: "Options with the same group are listed together under its name.",
            title: "Groups, descriptions and icons",
            tsx: include_str!("../../../../examples/input_select/groups_descriptions_and_icons.tsx"),
            view: groups_descriptions_and_icons::example,
        },
    ],
    instead: &[
        ("InputCombobox", "More than about 12 options, with search."),
        ("InputRadio", "Two to five options that stay visible."),
        ("InputSwitch", "A setting that is on or off."),
    ],
    keyboard: &[
        key(&["Enter", "Space", "Down", "Up"], "On the field: opens the list."),
        key(&["Down", "Up"], "Moves the highlight."),
        key(&["Home", "End"], "Jumps to the first or last option."),
        key(&["Enter", "Space"], "Chooses the highlighted option."),
        key(&["Esc"], "Closes the list."),
        key(&["Tab"], "Closes the list and moves on."),
    ],
    mouse: &[],
    name: "input_select",
    playground: Some(playground::view),
    summary: "A single choice from a short list, opened as a square list under the field.",
};
