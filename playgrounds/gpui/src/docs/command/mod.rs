#[path = "../../../../examples/command/in_the_page.rs"]
mod in_the_page;
#[path = "../../../../examples/command/opened_by_a_button.rs"]
mod opened_by_a_button;
mod playground;
#[path = "../../../../examples/command/with_a_hotkey.rs"]
mod with_a_hotkey;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Command",
            note: "Made with Command::new(id). It has no on_select for every item, no empty text part and no \
                first query.",
            rows: &[
                api(
                    "default_open",
                    &["bool"],
                    Some("false"),
                    "Starts the modal open.",
                ),
                api(
                    "groups",
                    &["impl IntoIterator<Item = CommandGroup>"],
                    None,
                    "Adds groups of items.",
                ),
                api(
                    "handle",
                    &["&OpenHandle"],
                    None,
                    "Lets the app open and close it from code.",
                ),
                api(
                    "hotkey",
                    &["&'static str"],
                    None,
                    "\"k\" opens it with Cmd or Ctrl and K. A full key string also works.",
                ),
                api(
                    "inline",
                    &["bool"],
                    Some("false"),
                    "Shows it in the page instead of a modal.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Names the modal and the search box.",
                ),
                api(
                    "on_close",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "The user asks to close the modal.",
                ),
                api(
                    "on_open",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "The user asks to open the modal.",
                ),
                api("open", &["bool"], None, "Controlled state of the modal."),
                api(
                    "placeholder",
                    &["impl Into<SharedString>"],
                    None,
                    "Text of the empty search box.",
                ),
                api(
                    "trigger",
                    &["impl IntoElement"],
                    None,
                    "The element that opens the modal.",
                ),
            ],
        },
        ApiPart {
            name: "CommandGroup",
            note: "Made with CommandGroup::new(label).",
            rows: &[api(
                "items",
                &["impl IntoIterator<Item = CommandItem>"],
                None,
                "Adds items.",
            )],
        },
        ApiPart {
            name: "CommandItem",
            note: "Made with CommandItem::new(label).",
            rows: &[
                api("disabled", &["bool"], Some("false"), "Shown, but it does not run."),
                api("icon", &["IconName"], None, "Icon before the label."),
                api(
                    "keywords",
                    &["impl Into<SharedString>"],
                    None,
                    "Extra words the search matches.",
                ),
                api(
                    "on_select",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Runs when the item is chosen.",
                ),
                api(
                    "shortcut",
                    &["impl Into<SharedString>"],
                    None,
                    "Keys shown at the end. It does not bind them.",
                ),
            ],
        },
    ],
    donts: &[
        "Make it the only way to reach something.",
        "Take Cmd+K when your app already uses it.",
    ],
    dos: &[
        "Offer every main page and action.",
        "Add keywords for other names people use.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/command/in_the_page.rs"),
            text: "With inline it is always visible, for a page or a panel of your own.",
            title: "In the page",
            tsx: include_str!("../../../../examples/command/in_the_page.tsx"),
            view: in_the_page::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/command/opened_by_a_button.rs"),
            text: "A choice, Esc or a press outside closes the modal.",
            title: "Opened by a button",
            tsx: include_str!("../../../../examples/command/opened_by_a_button.tsx"),
            view: |_, cx| stateless(opened_by_a_button::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/command/with_a_hotkey.rs"),
            text: "The hotkey also works while the user types in a field.",
            title: "With a hotkey",
            tsx: include_str!("../../../../examples/command/with_a_hotkey.tsx"),
            view: |_, cx| stateless(with_a_hotkey::example, cx),
        },
    ],
    instead: &[
        ("Menu", "A short list of actions behind a button."),
        ("InputCombobox", "Picks a value in a form."),
        ("KeyboardShortcuts", "Lists the keys of the app."),
    ],
    keyboard: &[
        key(&["Down", "Tab"], "Moves to the next item and wraps."),
        key(&["Up", "Shift+Tab"], "Moves to the previous item and wraps."),
        key(&["Enter"], "Runs the highlighted item."),
        key(&["Esc"], "Closes the modal."),
        key(&["Ctrl+K", "Cmd+K"], "Opens or closes the modal when hotkey is k."),
    ],
    mouse: &[],
    name: "command",
    playground: Some(playground::view),
    summary: "A search box over a grouped list of pages and actions, run with the keyboard.",
};
