mod playground;
#[path = "../../../../examples/page_header/title_and_actions.rs"]
mod title_and_actions;
#[path = "../../../../examples/page_header/with_a_breadcrumb.rs"]
mod with_a_breadcrumb;
#[path = "../../../../examples/page_header/with_tabs.rs"]
mod with_tabs;

use super::{ApiPart, Doc, Example, api, key, stateless};

const ANATOMY: &str = r#"PageHeader::new()
    .breadcrumb(breadcrumb)
    .child(PageHeaderTitle::new(title))
    .child(PageHeaderDescription::new(description))
    .actions(actions)
    .tabs(tabs)"#;

pub const DOC: Doc = Doc {
    anatomy: Some(ANATOMY),
    api: &[
        ApiPart {
            name: "PageHeader",
            note: "Made with PageHeader::new().",
            rows: &[
                api(
                    "actions",
                    &["impl IntoElement"],
                    None,
                    "Buttons at the end of the title row.",
                ),
                api(
                    "breadcrumb",
                    &["Breadcrumb"],
                    None,
                    "Path shown above the title.",
                ),
                api(
                    "child",
                    &["impl IntoElement"],
                    None,
                    "Adds PageHeaderTitle or PageHeaderDescription.",
                ),
                api(
                    "tabs",
                    &["impl IntoElement"],
                    None,
                    "Tabs on the bottom line. You render the panels.",
                ),
            ],
        },
        ApiPart {
            name: "PageHeaderTitle and PageHeaderDescription",
            note: "They take only their text. The title is a heading of level 1.",
            rows: &[api(
                "new",
                &["impl Into<SharedString>"],
                None,
                "The text of the title or of the description.",
            )],
        },
    ],
    donts: &[
        "Repeat the title in a card heading below.",
        "Put several primary actions.",
    ],
    dos: &["Keep one primary action.", "Put one at the top of each page."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/page_header/title_and_actions.rs"),
            text: "The actions apply to the whole page and wrap under the title when there is no room.",
            title: "Title and actions",
            tsx: include_str!("../../../../examples/page_header/title_and_actions.tsx"),
            view: |_, cx| stateless(title_and_actions::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/page_header/with_a_breadcrumb.rs"),
            text: "The path sits above the title.",
            title: "With a breadcrumb",
            tsx: include_str!("../../../../examples/page_header/with_a_breadcrumb.tsx"),
            view: |_, cx| stateless(with_a_breadcrumb::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/page_header/with_tabs.rs"),
            text: "The tabs sit on the bottom line of the header.",
            title: "With tabs",
            tsx: include_str!("../../../../examples/page_header/with_tabs.tsx"),
            view: with_tabs::example,
        },
    ],
    instead: &[
        ("AppShell", "The frame of the app, with its sidebar and top bar."),
        ("AppBar", "The top of a screen on a phone."),
        ("Card", "The title of one block inside a page."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves through the breadcrumb links, the actions and the active tab."),
        key(
            &["Left", "Right", "Up", "Down", "Home", "End"],
            "Moves between the tabs and opens them.",
        ),
    ],
    mouse: &[],
    name: "page_header",
    playground: Some(playground::view),
    summary: "The top of a page: title, description and actions, with an optional breadcrumb and tabs.",
};
