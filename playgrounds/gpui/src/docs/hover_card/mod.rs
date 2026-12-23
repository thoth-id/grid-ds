#[path = "../../../../examples/hover_card/aligned_to_the_end.rs"]
mod aligned_to_the_end;
mod playground;
#[path = "../../../../examples/hover_card/profile_preview.rs"]
mod profile_preview;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "HoverCard",
            note: "Made with HoverCard::new(id). The content is its children.",
            rows: &[
                api(
                    "trigger",
                    &["impl IntoElement"],
                    None,
                    "A focusable element that opens it.",
                ),
                api("child", &["impl IntoElement"], None, "Content of the card."),
                api(
                    "align",
                    &["Align"],
                    Some("Align::Start"),
                    "Which edge of the trigger it lines up with.",
                ),
                api(
                    "width",
                    &["Pixels"],
                    Some("px(280.0)"),
                    "Width of the card.",
                ),
                api(
                    "open_delay",
                    &["Duration"],
                    Some("700ms"),
                    "Wait before it opens.",
                ),
                api(
                    "close_delay",
                    &["Duration"],
                    Some("300ms"),
                    "Wait before it closes.",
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
    ],
    donts: &[
        "Put forms or required details in it; touch does not open it.",
        "Use it as the only way to an action.",
    ],
    dos: &[
        "Use it for profile and record previews.",
        "Put the same information on the page the trigger leads to.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/hover_card/profile_preview.rs"),
            text: "Hover or focus the name. Everything in the card is also on the profile page.",
            title: "Profile preview",
            tsx: include_str!("../../../../examples/hover_card/profile_preview.tsx"),
            view: |_, cx| stateless(profile_preview::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/hover_card/aligned_to_the_end.rs"),
            text: "The card lines up with the right edge of the trigger and opens sooner.",
            title: "Aligned to the end",
            tsx: include_str!("../../../../examples/hover_card/aligned_to_the_end.tsx"),
            view: |_, cx| stateless(aligned_to_the_end::example, cx),
        },
    ],
    instead: &[
        ("Popover", "Content to use, opened by a click."),
        ("Tooltip", "A short name or hint."),
    ],
    keyboard: &[
        key(
            &["Tab"],
            "Focus on the trigger opens the card after the delay. It stays open while focus is inside.",
        ),
        key(&["Esc"], "Closes the card."),
    ],
    mouse: &[],
    name: "hover_card",
    playground: Some(playground::view),
    summary: "A square card that previews a link or a name when the pointer rests on it or it gets keyboard focus.",
};
