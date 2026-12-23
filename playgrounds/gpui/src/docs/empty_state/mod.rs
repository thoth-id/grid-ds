#[path = "../../../../examples/empty_state/no_results.rs"]
mod no_results;
#[path = "../../../../examples/empty_state/nothing_yet.rs"]
mod nothing_yet;
mod playground;
#[path = "../../../../examples/empty_state/without_an_action.rs"]
mod without_an_action;

use super::{ApiPart, Doc, Example, api, stateless};

const ANATOMY: &str = r#"EmptyState::new()
    .child(EmptyStateTitle::new(title))
    .child(EmptyStateDescription::new(description))
    .child(EmptyStateActions::new().child(button))"#;

pub const DOC: Doc = Doc {
    anatomy: Some(ANATOMY),
    api: &[
        ApiPart {
            name: "EmptyState",
            note: "Made with EmptyState::new().",
            rows: &[
                api(
                    "child",
                    &["impl IntoElement"],
                    None,
                    "Adds a part, in the order written.",
                ),
                api(
                    "icon",
                    &["IconName"],
                    Some("IconName::Inbox"),
                    "Material Symbols glyph in the square.",
                ),
            ],
        },
        ApiPart {
            name: "EmptyStateActions",
            note: "Made with EmptyStateActions::new(). EmptyStateTitle and EmptyStateDescription take their text in new(text).",
            rows: &[api("child", &["impl IntoElement"], None, "Adds a button.")],
        },
    ],
    donts: &[
        "Use jokes or illustrations.",
        "Show it while the content is still loading.",
    ],
    dos: &["Say what will appear here and how to add the first one."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/empty_state/nothing_yet.rs"),
            text: "Say what will appear here and offer the action that creates it.",
            title: "Nothing yet",
            tsx: include_str!("../../../../examples/empty_state/nothing_yet.tsx"),
            view: |_, cx| stateless(nothing_yet::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/empty_state/no_results.rs"),
            text: "When a search or a filter matches nothing, offer the way back.",
            title: "No results",
            tsx: include_str!("../../../../examples/empty_state/no_results.tsx"),
            view: |_, cx| stateless(no_results::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/empty_state/without_an_action.rs"),
            text: "Leave the actions out when there is nothing to do.",
            title: "Without an action",
            tsx: include_str!("../../../../examples/empty_state/without_an_action.tsx"),
            view: |_, cx| stateless(without_an_action::example, cx),
        },
    ],
    instead: &[
        ("Skeleton", "Content that is still loading."),
        ("Spinner", "A short wait."),
        ("Alert", "Something went wrong."),
    ],
    keyboard: &[],
    mouse: &[],
    name: "empty_state",
    playground: Some(playground::view),
    summary: "What a list or page shows when it has nothing yet: an icon, a title, a sentence and an action.",
};
