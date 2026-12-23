#[path = "../../../../examples/banner/closed_by_the_user.rs"]
mod closed_by_the_user;
mod playground;
#[path = "../../../../examples/banner/tones.rs"]
mod tones;
#[path = "../../../../examples/banner/with_a_title_and_an_action.rs"]
mod with_a_title_and_an_action;
#[path = "../../../../examples/banner/with_another_icon.rs"]
mod with_another_icon;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Banner",
            note: "Made with Banner::new(id). Warning and danger are alerts, the others a status. There is no sticky.",
            rows: &[
                api(
                    "actions",
                    &["impl IntoElement"],
                    None,
                    "A button after the text.",
                ),
                api(
                    "child",
                    &["impl IntoElement"],
                    None,
                    "A BannerTitle or a BannerContent.",
                ),
                api(
                    "dismissible",
                    &["bool"],
                    Some("false"),
                    "Adds a close button. A closed banner stays closed under its id.",
                ),
                api(
                    "icon",
                    &["IconName"],
                    None,
                    "Replaces the icon of the tone.",
                ),
                api(
                    "on_close",
                    &["Fn(&mut Window, &mut App)"],
                    None,
                    "Runs when the user closes it.",
                ),
                api(
                    "tone",
                    &["BannerTone"],
                    Some("BannerTone::Neutral"),
                    "What the notice means.",
                ),
            ],
        },
        ApiPart {
            name: "BannerTitle, BannerContent",
            note: "Made with new(text).",
            rows: &[
                api(
                    "new",
                    &["impl Into<SharedString>"],
                    None,
                    "The bold start, or the text.",
                ),
            ],
        },
    ],
    donts: &["Stack more than one banner."],
    dos: &["Keep it to one line and one action."],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/banner/tones.rs"),
            text: "Pick a tone. Only warning and danger tint the background.",
            title: "Tones",
            tsx: include_str!("../../../../examples/banner/tones.tsx"),
            view: tones::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/banner/with_a_title_and_an_action.rs"),
            text: "The title and the content render in the order written. The action sits after the text.",
            title: "With a title and an action",
            tsx: include_str!("../../../../examples/banner/with_a_title_and_an_action.tsx"),
            view: |_, cx| stateless(with_a_title_and_an_action::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/banner/closed_by_the_user.rs"),
            text: "dismissible adds a close button, and on_close reports it.",
            title: "Closed by the user",
            tsx: include_str!("../../../../examples/banner/closed_by_the_user.tsx"),
            view: closed_by_the_user::example,
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/banner/with_another_icon.rs"),
            text: "icon replaces the glyph of the tone.",
            title: "With another icon",
            tsx: include_str!("../../../../examples/banner/with_another_icon.tsx"),
            view: |_, cx| stateless(with_another_icon::example, cx),
        },
    ],
    instead: &[
        ("Alert", "A message inside the content."),
        ("Toast", "The result of an action."),
        ("Dialog", "A decision that blocks the page."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the action and to the close button."),
        key(&["Enter", "Space"], "Presses the focused button."),
    ],
    mouse: &[],
    name: "banner",
    playground: Some(playground::view),
    summary: "A notice across the top of a page or app.",
};
