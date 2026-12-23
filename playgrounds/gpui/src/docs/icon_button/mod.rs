#[path = "../../../../examples/icon_button/joined_in_a_group.rs"]
mod joined_in_a_group;
mod playground;
#[path = "../../../../examples/icon_button/sizes.rs"]
mod sizes;
#[path = "../../../../examples/icon_button/variants_and_tones.rs"]
mod variants_and_tones;
#[path = "../../../../examples/icon_button/with_a_tooltip.rs"]
mod with_a_tooltip;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "IconButton",
            note: "Made with IconButton::new(id, label, icon). The label names it for screen readers.",
            rows: &[
                api(
                    "disabled",
                    &["bool"],
                    Some("false"),
                    "Dims the button and ignores clicks.",
                ),
                api(
                    "focus_handle",
                    &["&FocusHandle"],
                    None,
                    "Uses this handle, for an app that moves focus to the button.",
                ),
                api(
                    "on_click",
                    &["Fn(&ClickEvent, &mut Window, &mut App)"],
                    None,
                    "Runs on click, and on Enter or Space when the button has focus.",
                ),
                api(
                    "size",
                    &["Size"],
                    Some("Size::Md"),
                    "Height and width. The density changes what Md means.",
                ),
                api(
                    "tone",
                    &["ActionTone"],
                    Some("ActionTone::Neutral"),
                    "Danger only for actions that cannot be undone.",
                ),
                api(
                    "variant",
                    &["ButtonVariant"],
                    Some("ButtonVariant::Secondary"),
                    "Weight of the action in the view.",
                ),
            ],
        },
    ],
    donts: &[
        "Use it for the main action of a page.",
    ],
    dos: &[
        "Name it with the action: \"Delete\", not \"Trash icon\".",
        "Wrap it in Tooltip when the icon is not obvious.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/icon_button/variants_and_tones.rs"),
            text: "The variant sets the weight of the action. The danger tone is only for actions that cannot be undone.",
            title: "Variants and tones",
            tsx: include_str!("../../../../examples/icon_button/variants_and_tones.tsx"),
            view: |_, cx| stateless(variants_and_tones::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/icon_button/sizes.rs"),
            text: "Leave size out to follow the density. Set it only to match a neighbour.",
            title: "Sizes",
            tsx: include_str!("../../../../examples/icon_button/sizes.tsx"),
            view: |_, cx| stateless(sizes::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/icon_button/with_a_tooltip.rs"),
            text: "Name the action in a tooltip when the icon alone is not obvious.",
            title: "With a tooltip",
            tsx: include_str!("../../../../examples/icon_button/with_a_tooltip.tsx"),
            view: |_, cx| stateless(with_a_tooltip::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/icon_button/joined_in_a_group.rs"),
            text: "The button is as wide as it is tall, so a row of them lines up.",
            title: "Joined in a group",
            tsx: include_str!("../../../../examples/icon_button/joined_in_a_group.tsx"),
            view: |_, cx| stateless(joined_in_a_group::example, cx),
        },
    ],
    instead: &[
        ("Button", "The main action of a page, or any action that needs a label."),
        ("Menu", "Several actions behind one button."),
        ("Toggle", "A pressed state in a toolbar."),
    ],
    keyboard: &[
        key(&["Enter", "Space"], "Presses the button."),
    ],
    mouse: &[],
    name: "icon_button",
    playground: Some(playground::view),
    summary: "Square button that holds one icon, with the variants and sizes of Button.",
};
