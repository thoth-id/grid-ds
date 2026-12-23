#[path = "../../../../examples/badge/in_a_list.rs"]
mod in_a_list;
mod playground;
#[path = "../../../../examples/badge/tones.rs"]
mod tones;
#[path = "../../../../examples/badge/with_a_dot.rs"]
mod with_a_dot;

use super::{ApiPart, Doc, Example, api, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[ApiPart {
        name: "Badge",
        note: "Made with Badge::new(label).",
        rows: &[
            api(
                "dot",
                &["bool"],
                Some("false"),
                "Adds a small square in the tone colour.",
            ),
            api(
                "icon",
                &["IconName"],
                None,
                "A 12px icon before the label. GPUI only.",
            ),
            api(
                "tone",
                &["Tone"],
                Some("Tone::Neutral"),
                "The meaning of the status.",
            ),
        ],
    }],
    donts: &[
        "Use colour tones for categories or tags. Use neutral.",
        "Let the colour be the only cue.",
    ],
    dos: &["Write one or two words in sentence case."],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/badge/tones.rs"),
            text: "The text says the state and the colour backs it up.",
            title: "Tones",
            tsx: include_str!("../../../../examples/badge/tones.tsx"),
            view: |_, cx| stateless(tones::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/badge/with_a_dot.rs"),
            text: "A square before the label, for states that change.",
            title: "With a dot",
            tsx: include_str!("../../../../examples/badge/with_a_dot.tsx"),
            view: |_, cx| stateless(with_a_dot::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/badge/in_a_list.rs"),
            text: "Badges are made for lists and tables.",
            title: "In a list",
            tsx: include_str!("../../../../examples/badge/in_a_list.tsx"),
            view: |_, cx| stateless(in_a_list::example, cx),
        },
    ],
    instead: &[
        ("Alert", "A message about the page."),
        ("Toast", "The result of an action."),
        ("Toggle", "A state the user can switch."),
    ],
    keyboard: &[],
    mouse: &[],
    name: "badge",
    playground: Some(playground::view),
    summary: "Short status label. It is the main place where a status colour appears.",
};
