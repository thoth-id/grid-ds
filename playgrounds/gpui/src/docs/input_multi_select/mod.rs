#[path = "../../../../examples/input_multi_select/a_limit.rs"]
mod a_limit;
#[path = "../../../../examples/input_multi_select/create_new_values.rs"]
mod create_new_values;
#[path = "../../../../examples/input_multi_select/custom_empty_text.rs"]
mod custom_empty_text;
#[path = "../../../../examples/input_multi_select/error_locked_and_disabled.rs"]
mod error_locked_and_disabled;
#[path = "../../../../examples/input_multi_select/groups_and_icons.rs"]
mod groups_and_icons;
#[path = "../../../../examples/input_multi_select/pick_several.rs"]
mod pick_several;
mod playground;

use super::{ApiPart, Doc, Example, api, field_rows, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "InputMultiSelect",
            note: "Made with InputMultiSelect::new(id, options). The app keeps the values.",
            rows: &[
                field_rows::ARIA_LABEL,
                api(
                    "creatable",
                    &["bool"],
                    Some("false"),
                    "Adds a Create row. Enter or a comma adds the text typed.",
                ),
                field_rows::DEFAULT_OPEN,
                field_rows::DISABLED,
                api(
                    "empty",
                    &["impl Into<SharedString>"],
                    None,
                    "The text shown when nothing matches. Default: No results.",
                ),
                field_rows::ERROR,
                field_rows::HANDLE,
                field_rows::HINT,
                field_rows::LABEL,
                field_rows::LOCKED,
                api(
                    "max",
                    &["usize"],
                    None,
                    "Most values that can be chosen.",
                ),
                field_rows::ON_CLOSE,
                field_rows::ON_OPEN,
                api(
                    "on_value_change",
                    &["Fn(&Vec<SharedString>, &mut Window, &mut App)"],
                    None,
                    "Runs with all the values after one is added or removed.",
                ),
                field_rows::OPEN,
                field_rows::PLACEHOLDER,
                field_rows::RENDER_OPTION,
                field_rows::RENDER_VALUE,
                field_rows::REQUIRED,
                field_rows::SIZE,
                api(
                    "value",
                    &["IntoIterator<Item = impl Into<SharedString>>"],
                    None,
                    "The chosen values, in order.",
                ),
            ],
        },
        ApiPart {
            name: "InputOption",
            note: "InputOption::new(value, label), an item of the list.",
            rows: &[
                field_rows::OPTION_DESCRIPTION,
                api(
                    "disabled",
                    &["bool"],
                    Some("false"),
                    "Shown in the list but cannot be chosen.",
                ),
                field_rows::OPTION_GROUP,
                field_rows::OPTION_ICON,
                field_rows::OPTION_KEYWORDS,
            ],
        },
    ],
    donts: &[
        "Use it for fewer than four options; use InputCheckbox with options.",
    ],
    dos: &[
        "Use it when people pick several values from a known set.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_multi_select/pick_several.rs"),
            text: "Chosen values are tags and leave the list. Typing filters it.",
            title: "Pick several",
            tsx: include_str!("../../../../examples/input_multi_select/pick_several.tsx"),
            view: pick_several::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_multi_select/create_new_values.rs"),
            text: "Add a value that is not in the list.",
            title: "Create new values",
            tsx: include_str!("../../../../examples/input_multi_select/create_new_values.tsx"),
            view: create_new_values::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_multi_select/a_limit.rs"),
            text: "At the limit the list stops opening.",
            title: "A limit",
            tsx: include_str!("../../../../examples/input_multi_select/a_limit.tsx"),
            view: a_limit::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_multi_select/custom_empty_text.rs"),
            text: "Say what the search did not find.",
            title: "Custom empty text",
            tsx: include_str!("../../../../examples/input_multi_select/custom_empty_text.tsx"),
            view: custom_empty_text::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_multi_select/error_locked_and_disabled.rs"),
            text: "Locked tags cannot be removed.",
            title: "Error, locked and disabled",
            tsx: include_str!("../../../../examples/input_multi_select/error_locked_and_disabled.tsx"),
            view: |_, cx| stateless(error_locked_and_disabled::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_multi_select/groups_and_icons.rs"),
            text: "A tag keeps the icon of its option.",
            title: "Groups and icons",
            tsx: include_str!("../../../../examples/input_multi_select/groups_and_icons.tsx"),
            view: groups_and_icons::example,
        },
    ],
    instead: &[
        ("InputSelect", "One value from a short list."),
        ("InputCombobox", "One value from a long list, with search."),
        ("InputCheckbox", "A few options that are all visible."),
    ],
    keyboard: &[
        key(&["Down"], "Opens the list, or moves to the next option."),
        key(&["Up"], "Moves to the previous option."),
        key(&["Enter"], "Adds the highlighted option."),
        key(&[","], "With creatable, adds the text typed."),
        key(&["Backspace"], "On an empty field: removes the last tag."),
        key(&["Esc"], "Closes the list, then clears the text."),
        key(&["Tab", "Shift+Tab"], "Reaches the remove button of each tag."),
        key(&["Enter", "Space"], "On a remove button: removes the tag."),
    ],
    mouse: &[],
    name: "input_multi_select",
    playground: Some(playground::view),
    summary: "A field of tags: several values from a list, with search.",
};
