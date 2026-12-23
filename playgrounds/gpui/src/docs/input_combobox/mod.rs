#[path = "../../../../examples/input_combobox/controlled_value.rs"]
mod controlled_value;
#[path = "../../../../examples/input_combobox/custom_empty_text.rs"]
mod custom_empty_text;
#[path = "../../../../examples/input_combobox/disabled_options.rs"]
mod disabled_options;
#[path = "../../../../examples/input_combobox/error_locked_and_disabled.rs"]
mod error_locked_and_disabled;
mod playground;
#[path = "../../../../examples/input_combobox/groups_and_search_words.rs"]
mod groups_and_search_words;
#[path = "../../../../examples/input_combobox/masked_values.rs"]
mod masked_values;
#[path = "../../../../examples/input_combobox/search_a_list.rs"]
mod search_a_list;

use super::{ApiPart, Doc, Example, api, field_rows, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "InputCombobox",
            note: "Made with InputCombobox::new(id, options). The app keeps the value.",
            rows: &[
                field_rows::ARIA_LABEL,
                field_rows::DEFAULT_OPEN,
                api(
                    "default_query",
                    &["impl Into<SharedString>"],
                    None,
                    "The text the box starts with.",
                ),
                field_rows::DISABLED,
                api(
                    "empty",
                    &["impl Into<SharedString>"],
                    Some("\"No results\""),
                    "What the list says when nothing matches.",
                ),
                field_rows::ERROR,
                field_rows::HANDLE,
                field_rows::HINT,
                field_rows::LABEL,
                field_rows::LOCKED,
                field_rows::ON_CLOSE,
                field_rows::ON_OPEN,
                api(
                    "on_value_change",
                    &["Fn(&Option<SharedString>, &mut Window, &mut App)"],
                    None,
                    "Runs with the picked value, and with None when the text is emptied.",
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
                    "Shown, but it cannot be picked.",
                ),
                field_rows::OPTION_GROUP,
                field_rows::OPTION_ICON,
                field_rows::OPTION_KEYWORDS,
            ],
        },
    ],
    donts: &[
        "Use it for two to five options.",
    ],
    dos: &[
        "Use it when there are more than about 12 options.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_combobox/search_a_list.rs"),
            text: "Matching ignores case and accents and marks the matched part.",
            title: "Search a list",
            tsx: include_str!("../../../../examples/input_combobox/search_a_list.tsx"),
            view: search_a_list::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_combobox/custom_empty_text.rs"),
            text: "Say what to do when nothing matches.",
            title: "Custom empty text",
            tsx: include_str!("../../../../examples/input_combobox/custom_empty_text.tsx"),
            view: custom_empty_text::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_combobox/disabled_options.rs"),
            text: "A disabled option is shown, but it cannot be picked.",
            title: "Disabled options",
            tsx: include_str!("../../../../examples/input_combobox/disabled_options.tsx"),
            view: disabled_options::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_combobox/controlled_value.rs"),
            text: "The app keeps the value and can show it elsewhere.",
            title: "Controlled value",
            tsx: include_str!("../../../../examples/input_combobox/controlled_value.tsx"),
            view: controlled_value::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_combobox/error_locked_and_disabled.rs"),
            text: "An error replaces the hint. A locked list never opens.",
            title: "Error, locked and disabled",
            tsx: include_str!("../../../../examples/input_combobox/error_locked_and_disabled.tsx"),
            view: error_locked_and_disabled::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_combobox/groups_and_search_words.rs"),
            text: "Search covers the label, the description and keywords that are not shown.",
            title: "Groups and search words",
            tsx: include_str!("../../../../examples/input_combobox/groups_and_search_words.tsx"),
            view: groups_and_search_words::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_combobox/masked_values.rs"),
            text: "The label is never on screen. Screen readers still get it.",
            title: "Masked values",
            tsx: include_str!("../../../../examples/input_combobox/masked_values.tsx"),
            view: masked_values::example,
        },
    ],
    instead: &[
        ("InputSelect", "Up to about 12 options."),
        ("InputMultiSelect", "Several values from a list."),
        ("InputRadio", "Two to five options that stay visible."),
    ],
    keyboard: &[
        key(&["Down"], "Opens the list, or moves down."),
        key(&["Up"], "Moves up."),
        key(&["Enter"], "Picks the highlighted option."),
        key(&["Esc"], "Closes the list, then clears the text."),
    ],
    mouse: &[],
    name: "input_combobox",
    playground: Some(playground::view),
    summary: "A text field that filters a list of options as you type.",
};
