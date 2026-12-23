#[path = "../../../../examples/menubar/an_editor.rs"]
mod an_editor;
#[path = "../../../../examples/menubar/controlled.rs"]
mod controlled;
#[path = "../../../../examples/menubar/icons_and_danger_items.rs"]
mod icons_and_danger_items;
mod playground;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Menubar",
            note: "Made with Menubar::new(id).",
            rows: &[
                api(
                    "default_value",
                    &["impl Into<SharedString>"],
                    None,
                    "Value of the menu that starts open.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Names the bar for screen readers.",
                ),
                api("menu", &["MenubarMenu"], None, "Adds a menu."),
                api(
                    "on_value_change",
                    &["Fn(Option<SharedString>, &mut Window, &mut App)"],
                    None,
                    "The user opens, switches or closes a menu.",
                ),
                api(
                    "value",
                    &["Option<SharedString>"],
                    None,
                    "The app keeps the open menu. None closes all.",
                ),
            ],
        },
        ApiPart {
            name: "MenubarMenu",
            note: "Made with MenubarMenu::new(label).",
            rows: &[
                api(
                    "items",
                    &["impl IntoIterator<Item = MenuItem>"],
                    None,
                    "Adds the rows of the menu.",
                ),
                api(
                    "value",
                    &["impl Into<SharedString>"],
                    Some("the index"),
                    "Stable id of the menu.",
                ),
            ],
        },
        ApiPart {
            name: "MenuItem",
            note: "Made with MenuItem::new(label), MenuItem::label(text) or MenuItem::separator().",
            rows: &[
                api("disabled", &["bool"], Some("false"), "Shown, but skipped."),
                api("icon", &["IconName"], None, "Icon before the label."),
                api(
                    "on_select",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Runs when the row is chosen.",
                ),
                api(
                    "shortcut",
                    &["impl Into<SharedString>"],
                    None,
                    "Keys shown at the end. It does not bind them.",
                ),
                api(
                    "tone",
                    &["ActionTone"],
                    Some("ActionTone::Neutral"),
                    "Danger is for actions that cannot be undone.",
                ),
            ],
        },
    ],
    donts: &[
        "Use it for the navigation of a site.",
        "Use more than seven menus.",
    ],
    dos: &[
        "Keep each name to one word.",
        "Put the danger action last, after a separator.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/menubar/an_editor.rs"),
            text: "With one menu open, pointing at another name switches to it.",
            title: "An editor",
            tsx: include_str!("../../../../examples/menubar/an_editor.tsx"),
            view: an_editor::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/menubar/icons_and_danger_items.rs"),
            text: "The rows are those of Menu: icons, labels, separators, disabled and danger.",
            title: "Icons and danger items",
            tsx: include_str!("../../../../examples/menubar/icons_and_danger_items.tsx"),
            view: |_, cx| stateless(icons_and_danger_items::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/menubar/controlled.rs"),
            text: "Your app keeps the value of the open menu.",
            title: "Controlled",
            tsx: include_str!("../../../../examples/menubar/controlled.tsx"),
            view: controlled::example,
        },
    ],
    instead: &[
        ("Menu", "One list of actions behind a button."),
        ("NavigationMenu", "The header of a site."),
        ("Toolbar", "A row of controls that are always visible."),
    ],
    keyboard: &[
        key(
            &["Left", "Right"],
            "Moves between the names, and between open menus.",
        ),
        key(
            &["Home", "End"],
            "Goes to the first or last name, or row inside a menu.",
        ),
        key(&["Down", "Enter", "Space"], "Opens the menu on its first row."),
        key(&["Up"], "Opens the menu on its last row."),
        key(&["Down", "Up"], "Moves between the rows."),
        key(&["Enter", "Space"], "Runs the highlighted row."),
        key(&["A to Z"], "Jumps to the next row that starts with what you type."),
        key(&["Esc"], "Closes the menu and returns to the name."),
        key(&["Tab"], "Leaves the bar and closes the menu."),
    ],
    mouse: &[],
    name: "menubar",
    playground: Some(playground::view),
    summary: "A row of menus such as File, Edit and View, for apps that work like desktop apps.",
};
