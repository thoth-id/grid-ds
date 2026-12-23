#[path = "../../../../examples/app_bar/a_back_button.rs"]
mod a_back_button;
#[path = "../../../../examples/app_bar/a_large_title.rs"]
mod a_large_title;
mod playground;
#[path = "../../../../examples/app_bar/title_and_actions.rs"]
mod title_and_actions;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "AppBar",
            note: "Made with AppBar::new(id, title). It fills its parent and scrolls its children.",
            rows: &[
                api(
                    "action",
                    &["AppBarAction"],
                    None,
                    "Adds an icon button at the end, up to 2.",
                ),
                api(
                    "back_label",
                    &["impl Into<SharedString>"],
                    Some("\"Back\""),
                    "Name of the back button.",
                ),
                api(
                    "child",
                    &["impl IntoElement"],
                    None,
                    "Adds to the screen under the bar.",
                ),
                api(
                    "large",
                    &["bool"],
                    Some("false"),
                    "A large title that collapses into the bar.",
                ),
                api(
                    "on_back",
                    &["Fn(&ClickEvent, &mut Window, &mut App)"],
                    None,
                    "Shows the back button and runs on it.",
                ),
            ],
        },
        ApiPart {
            name: "AppBarAction",
            note: "Made with AppBarAction::new(icon, label). The label names the button.",
            rows: &[api(
                "on_click",
                &["Fn(&ClickEvent, &mut Window, &mut App)"],
                None,
                "The user presses it.",
            )],
        },
    ],
    donts: &[
        "Add more than 2 actions.",
        "Show a second large heading on the same screen.",
    ],
    dos: &[
        "Keep the title short.",
        "Show back on every screen under the first.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/app_bar/title_and_actions.rs"),
            text: "The title of the screen and up to two icon actions.",
            title: "Title and actions",
            tsx: include_str!("../../../../examples/app_bar/title_and_actions.tsx"),
            view: title_and_actions::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/app_bar/a_back_button.rs"),
            text: "With on_back the bar shows a button that returns to the screen before.",
            title: "A back button",
            tsx: include_str!("../../../../examples/app_bar/a_back_button.tsx"),
            view: a_back_button::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/app_bar/a_large_title.rs"),
            text: "Scroll the screen: the large title moves under the bar and shows in it.",
            title: "A large title",
            tsx: include_str!("../../../../examples/app_bar/a_large_title.tsx"),
            view: a_large_title::example,
        },
    ],
    instead: &[
        ("PageHeader", "The title of a page on a wide screen."),
        ("AppShell", "The frame of a whole app."),
        ("Toolbar", "A row of controls for the content."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves through back and the actions."),
        key(&["Enter", "Space"], "Presses the focused button."),
    ],
    mouse: &[],
    name: "app_bar",
    playground: Some(playground::view),
    summary: "The bar at the top of a phone screen, with its title, back and actions.",
};
