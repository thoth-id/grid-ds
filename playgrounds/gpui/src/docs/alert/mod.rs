mod playground;
#[path = "../../../../examples/alert/tones.rs"]
mod tones;
#[path = "../../../../examples/alert/warning_on_page_load.rs"]
mod warning_on_page_load;
#[path = "../../../../examples/alert/with_a_title_and_an_action.rs"]
mod with_a_title_and_an_action;

use super::{ApiPart, Doc, Example, api, stateless};

const ANATOMY: &str = r#"Alert::new()
    .child(AlertTitle::new(title))
    .child(AlertContent::new(text))
    .actions(button)"#;

pub const DOC: Doc = Doc {
    anatomy: Some(ANATOMY),
    api: &[
        ApiPart {
            name: "Alert",
            note: "Made with Alert::new(). AlertTitle::new(text) and AlertContent::new(text) take only their text.",
            rows: &[
                api(
                    "actions",
                    &["impl IntoElement"],
                    None,
                    "A button or two at the end of the row.",
                ),
                api(
                    "child",
                    &["impl IntoElement"],
                    None,
                    "Adds AlertTitle or AlertContent, in the order written.",
                ),
                api(
                    "role",
                    &["Option<AlertRole>"],
                    None,
                    "Replaces the role that follows the tone: Alert for warnings and dangers, Status for the rest. None announces nothing.",
                ),
                api(
                    "tone",
                    &["Tone"],
                    Some("Tone::Neutral"),
                    "The meaning of the message. Each tone has its own icon.",
                ),
            ],
        },
    ],
    donts: &[
        "Stack more than two.",
        "Use it to confirm every save. Use a toast.",
    ],
    dos: &["Say what happened and what to do next."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/alert/tones.rs"),
            text: "Each tone has its own icon, so colour is never the only cue.",
            title: "Tones",
            tsx: include_str!("../../../../examples/alert/tones.tsx"),
            view: |_, cx| stateless(tones::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/alert/with_a_title_and_an_action.rs"),
            text: "A title says what happened. A small button fixes it.",
            title: "With a title and an action",
            tsx: include_str!("../../../../examples/alert/with_a_title_and_an_action.tsx"),
            view: |_, cx| stateless(with_a_title_and_an_action::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/alert/warning_on_page_load.rs"),
            text: "Set the status role so a warning that was already there is not announced as urgent.",
            title: "Warning on page load",
            tsx: include_str!("../../../../examples/alert/warning_on_page_load.tsx"),
            view: |_, cx| stateless(warning_on_page_load::example, cx),
        },
    ],
    instead: &[
        ("Banner", "A notice across the whole page."),
        ("Toast", "The result of an action."),
        ("Badge", "A state in a list or a table."),
        ("Confirm", "A decision before a destructive action."),
    ],
    keyboard: &[],
    mouse: &[],
    name: "alert",
    playground: Some(playground::view),
    summary: "Inline message about the current page, with a status icon.",
};
