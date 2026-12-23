#[path = "../../../../examples/menu/actions_behind_a_button.rs"]
mod actions_behind_a_button;
#[path = "../../../../examples/menu/from_an_icon_button.rs"]
mod from_an_icon_button;
#[path = "../../../../examples/menu/groups_and_disabled_items.rs"]
mod groups_and_disabled_items;
#[path = "../../../../examples/menu/on_right_click.rs"]
mod on_right_click;
mod playground;

use super::{ApiPart, Doc, Example, api, key, mouse, stateless};

const ANATOMY: &str = r#"Menu::new(id)
    .trigger(trigger)
    .items([MenuItem::label(text), MenuItem::new(text), MenuItem::separator()])"#;

pub const DOC: Doc = Doc {
    anatomy: Some(ANATOMY),
    api: &[
        ApiPart {
            name: "Menu",
            note: "Made with Menu::new(id).",
            rows: &[
                api(
                    "trigger",
                    &["impl IntoElement"],
                    None,
                    "The element that opens the menu.",
                ),
                api(
                    "items",
                    &["impl IntoIterator<Item = MenuItem>"],
                    None,
                    "The rows, in order.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Names the menu for screen readers.",
                ),
                api(
                    "align",
                    &["Align"],
                    Some("Align::Start"),
                    "Edge of the trigger it lines up with: Start, Center or End.",
                ),
                api(
                    "handle",
                    &["&MenuHandle"],
                    None,
                    "Opens and closes it from code, also at a point.",
                ),
                api(
                    "default_open",
                    &["bool"],
                    Some("false"),
                    "Starts it open.",
                ),
                api(
                    "open",
                    &["bool"],
                    None,
                    "Controlled state. It asks to change through on_open and on_close.",
                ),
                api(
                    "on_close",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Runs when the user or the handle asks to close it.",
                ),
                api(
                    "on_open",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Runs when the user or the handle asks to open it.",
                ),
            ],
        },
        ApiPart {
            name: "MenuItem",
            note: "",
            rows: &[
                api(
                    "new",
                    &["impl Into<SharedString>"],
                    None,
                    "An action.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "A muted heading for the rows below it.",
                ),
                api(
                    "separator",
                    &[],
                    None,
                    "A line between groups.",
                ),
                api(
                    "disabled",
                    &["bool"],
                    Some("false"),
                    "Dims the item and ignores it.",
                ),
                api(
                    "icon",
                    &["IconName"],
                    None,
                    "Glyph before the label.",
                ),
                api(
                    "shortcut",
                    &["impl Into<SharedString>"],
                    None,
                    "Keys shown on the right. It does not bind them.",
                ),
                api(
                    "tone",
                    &["ActionTone"],
                    Some("ActionTone::Neutral"),
                    "Danger only for actions that cannot be undone.",
                ),
                api(
                    "on_select",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Runs when the item is chosen. The menu closes after it.",
                ),
            ],
        },
        ApiPart {
            name: "MenuHandle",
            note: "",
            rows: &[
                api(
                    "new",
                    &["&mut App"],
                    None,
                    "Makes the handle to keep in your view.",
                ),
                api(
                    "open",
                    &["&mut Window", "&mut App"],
                    None,
                    "Opens at the trigger.",
                ),
                api(
                    "open_at",
                    &["Point<Pixels>", "&mut Window", "&mut App"],
                    None,
                    "Opens with its corner at a point of the window.",
                ),
                api(
                    "close",
                    &["&mut Window", "&mut App"],
                    None,
                    "Closes it.",
                ),
                api(
                    "is_open",
                    &["&App"],
                    None,
                    "Whether it is open.",
                ),
            ],
        },
        ApiPart {
            name: "MenuContext",
            note: "A trait on elements.",
            rows: &[
                api(
                    "menu_context",
                    &["&MenuHandle"],
                    None,
                    "On any element that takes focus: a right-click or Shift+F10 opens the menu.",
                ),
            ],
        },
    ],
    donts: &[
        "Use it to pick a value.",
        "Put actions only in a context menu.",
    ],
    dos: &[
        "Start each item with a verb: \"Rename\", \"Delete\".",
        "Put destructive items last, after a separator.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/menu/actions_behind_a_button.rs"),
            text: "Put the destructive action last, after a separator.",
            title: "Actions behind a button",
            tsx: include_str!("../../../../examples/menu/actions_behind_a_button.tsx"),
            view: |_, cx| stateless(actions_behind_a_button::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/menu/groups_and_disabled_items.rs"),
            text: "A label names a group. A disabled item stays visible and cannot be chosen.",
            title: "Groups and disabled items",
            tsx: include_str!("../../../../examples/menu/groups_and_disabled_items.tsx"),
            view: |_, cx| stateless(groups_and_disabled_items::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/menu/from_an_icon_button.rs"),
            text: "Align it to the end when the button sits at the right edge.",
            title: "From an icon button",
            tsx: include_str!("../../../../examples/menu/from_an_icon_button.tsx"),
            view: |_, cx| stateless(from_an_icon_button::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/menu/on_right_click.rs"),
            text: "A right-click is hidden on touch, so offer the same actions somewhere visible too.",
            title: "On right-click",
            tsx: include_str!("../../../../examples/menu/on_right_click.tsx"),
            view: on_right_click::example,
        },
    ],
    instead: &[
        ("InputSelect", "Picks a value for a field."),
        ("ActionSheet", "A short list of actions on a phone."),
        ("Command", "Every page and action, with search."),
    ],
    keyboard: &[
        key(
            &["Enter"],
            "On the trigger, opens it with the first item focused. On an item, chooses it.",
        ),
        key(&["Space"], "On the trigger, opens it. On an item, chooses it."),
        key(&["Down"], "On the trigger, opens it. Inside, moves to the next item."),
        key(&["Up"], "Moves to the previous item."),
        key(&["Home"], "Moves to the first item."),
        key(&["End"], "Moves to the last item."),
        key(&["A to Z"], "Jumps to the next item that starts with what you type."),
        key(&["Esc"], "Closes it. Focus returns to the trigger."),
        key(&["Tab"], "Closes it and moves on."),
        key(
            &["Shift+F10", "Menu", "Ctrl+Enter"],
            "Opens a context menu on the focused element. Ctrl+Enter is for macOS.",
        ),
    ],
    mouse: &[
        mouse(
            &["Right click"],
            "",
            "Opens a context menu at the pointer, on an element with menu_context.",
        ),
    ],
    name: "menu",
    playground: Some(playground::view),
    summary: "List of actions that opens from a button, from a right-click on an element or from code.",
};
