#[path = "../../../../examples/keyboard_shortcuts/alternative_keys.rs"]
mod alternative_keys;
#[path = "../../../../examples/keyboard_shortcuts/groups_of_shortcuts.rs"]
mod groups_of_shortcuts;
#[path = "../../../../examples/keyboard_shortcuts/opened_from_code.rs"]
mod opened_from_code;
mod playground;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "KeyboardShortcuts",
            note: "Made with KeyboardShortcuts::new(id).",
            rows: &[
                api(
                    "groups",
                    &["impl IntoIterator<Item = KeyboardShortcutsGroup>"],
                    None,
                    "A fixed list. Without it, the catalog entries that work where focus was.",
                ),
                api(
                    "hotkey",
                    &["impl Into<Option<&'static str>>"],
                    Some("Some(\"?\")"),
                    "The key that opens it. None turns it off.",
                ),
                api(
                    "title",
                    &["impl Into<SharedString>"],
                    Some("\"Keyboard shortcuts\""),
                    "Heading and accessible name, translated by default.",
                ),
                api(
                    "width",
                    &["Pixels"],
                    Some("px(720.0)"),
                    "Width of the dialog, never wider than the window.",
                ),
                api(
                    "trigger",
                    &["impl IntoElement"],
                    None,
                    "Opens it on a click.",
                ),
                api(
                    "handle",
                    &["&OpenHandle"],
                    None,
                    "Opens and closes it from code.",
                ),
                api("open", &["bool"], None, "Controlled state."),
                api("default_open", &["bool"], Some("false"), "Starts it open."),
                api(
                    "on_open",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Runs when it is asked to open.",
                ),
                api(
                    "on_close",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Runs when it is asked to close.",
                ),
            ],
        },
        ApiPart {
            name: "KeyboardShortcutsGroup",
            note: "Made with KeyboardShortcutsGroup::new(label).",
            rows: &[
                api(
                    "items",
                    &["impl IntoIterator<Item = KeyboardShortcutsItem>"],
                    None,
                    "The rows of the group.",
                ),
            ],
        },
        ApiPart {
            name: "KeyboardShortcutsItem",
            note: "Made with KeyboardShortcutsItem::new(label, keys).",
            rows: &[
                api(
                    "or",
                    &["impl Into<SharedString>"],
                    None,
                    "Another way to do it.",
                ),
            ],
        },
    ],
    donts: &[
        "Keep a second copy of keys the app already declares.",
        "Bind a key that a text field needs.",
    ],
    dos: &[
        "Group shortcuts by what they act on.",
        "List only keys that work.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/keyboard_shortcuts/groups_of_shortcuts.rs"),
            text: "Press ? or the button. The list is grouped by what the keys act on.",
            title: "Groups of shortcuts",
            tsx: include_str!("../../../../examples/keyboard_shortcuts/groups_of_shortcuts.tsx"),
            view: |_, cx| stateless(groups_of_shortcuts::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/keyboard_shortcuts/alternative_keys.rs"),
            text: "A row can have more than one way to do it. No key opens this one.",
            title: "Alternative keys",
            tsx: include_str!("../../../../examples/keyboard_shortcuts/alternative_keys.tsx"),
            view: |_, cx| stateless(alternative_keys::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/keyboard_shortcuts/opened_from_code.rs"),
            text: "Leave the trigger out and call open on the handle.",
            title: "Opened from code",
            tsx: include_str!("../../../../examples/keyboard_shortcuts/opened_from_code.tsx"),
            view: opened_from_code::example,
        },
    ],
    instead: &[
        ("Command", "Searching for an action and running it."),
        ("Dialog", "Other help content."),
    ],
    keyboard: &[
        key(
            &["?"],
            "Opens it, unless focus is in a text field or another layer. hotkey changes the key.",
        ),
        key(&["Enter", "Space"], "On the trigger, opens it."),
        key(&["Tab"], "Stays inside the dialog."),
        key(&["Esc"], "Closes it."),
    ],
    mouse: &[],
    name: "keyboard_shortcuts",
    playground: Some(playground::view),
    summary: "A dialog that lists the keyboard shortcuts of an app in groups, one row each with its key caps.",
};
