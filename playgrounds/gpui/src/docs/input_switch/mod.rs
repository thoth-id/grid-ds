#[path = "../../../../examples/input_switch/a_setting.rs"]
mod a_setting;
#[path = "../../../../examples/input_switch/controlled_value.rs"]
mod controlled_value;
#[path = "../../../../examples/input_switch/locked_and_disabled.rs"]
mod locked_and_disabled;
mod playground;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "InputSwitch",
            note: "Made with InputSwitch::new(id). It has no hint, error, size or required.",
            rows: &[
                api(
                    "checked",
                    &["bool"],
                    Some("false"),
                    "Turns it on.",
                ),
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
                    "Text next to the switch.",
                ),
                api(
                    "locked",
                    &["bool"],
                    Some("false"),
                    "Keeps focus and the value, and ignores clicks and keys.",
                ),
                api(
                    "on_checked_change",
                    &["Fn(bool, &mut Window, &mut App)"],
                    None,
                    "Runs with the new state.",
                ),
            ],
        },
    ],
    donts: &[
        "Label the state, such as \"On\".",
        "Use it in a form that needs a Save button.",
    ],
    dos: &[
        "Label the setting, such as \"Notifications\".",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_switch/a_setting.rs"),
            text: "Takes effect at once. Label the setting, not the state.",
            title: "A setting",
            tsx: include_str!("../../../../examples/input_switch/a_setting.tsx"),
            view: a_setting::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_switch/controlled_value.rs"),
            text: "The app keeps the value and can show it elsewhere.",
            title: "Controlled value",
            tsx: include_str!("../../../../examples/input_switch/controlled_value.tsx"),
            view: controlled_value::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_switch/locked_and_disabled.rs"),
            text: "A locked switch keeps focus and its value. A disabled one is faded.",
            title: "Locked and disabled",
            tsx: include_str!("../../../../examples/input_switch/locked_and_disabled.tsx"),
            view: locked_and_disabled::example,
        },
    ],
    instead: &[
        ("InputCheckbox", "A choice that takes effect on save."),
        ("Toggle", "A pressed state in a toolbar."),
        ("SegmentedControl", "Switching between named views."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves focus to the switch."),
        key(&["Enter", "Space"], "Turns it on or off."),
    ],
    mouse: &[],
    name: "input_switch",
    playground: Some(playground::view),
    summary: "A square toggle for a setting that takes effect at once.",
};
