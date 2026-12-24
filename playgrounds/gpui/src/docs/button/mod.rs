#[path = "../../../../examples/button/full_width.rs"]
mod full_width;
#[path = "../../../../examples/button/joined_in_a_group.rs"]
mod joined_in_a_group;
#[path = "../../../../examples/button/loading.rs"]
mod loading;
mod playground;
#[path = "../../../../examples/button/sizes.rs"]
mod sizes;
#[path = "../../../../examples/button/variants_and_tones.rs"]
mod variants_and_tones;
#[path = "../../../../examples/button/with_an_icon.rs"]
mod with_an_icon;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[ApiPart {
        name: "Button",
        note: "Made with Button::new(id, label).",
        rows: &[
            api(
                "block",
                &["bool"],
                Some("false"),
                "Fills the width of the container, for stacked actions.",
            ),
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
                "icon",
                &["IconName"],
                None,
                "Material Symbols glyph before the label.",
            ),
            api(
                "icon_only",
                &["bool"],
                Some("false"),
                "Draws only the icon. The label still names it for screen readers.",
            ),
            api(
                "loading",
                &["bool"],
                Some("false"),
                "Shows the spinner and blocks clicks. The button keeps the focus.",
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
                "Height and padding. The density changes what Md means.",
            ),
            api(
                "tone",
                &["ActionTone"],
                Some("ActionTone::Neutral"),
                "Danger only for actions that cannot be undone.",
            ),
            api(
                "trailing_icon",
                &["IconName"],
                None,
                "Icon after the label, such as the caret of a menu button.",
            ),
            api(
                "variant",
                &["ButtonVariant"],
                Some("ButtonVariant::Secondary"),
                "Weight of the action in the view.",
            ),
        ],
    }],
    donts: &[
        "Use the danger tone for \"Cancel\".",
        "Put two primary buttons side by side.",
    ],
    dos: &[
        "Label it with a verb: \"Save\", \"Export CSV\".",
        "Join related buttons with Group.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/button/variants_and_tones.rs"),
            text: "The variant sets the weight of the action. The danger tone is only for actions that cannot be undone.",
            title: "Variants and tones",
            tsx: include_str!("../../../../examples/button/variants_and_tones.tsx"),
            view: |_, cx| stateless(variants_and_tones::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/button/sizes.rs"),
            text: "Leave size out to follow the density. Set it only to match a neighbour.",
            title: "Sizes",
            tsx: include_str!("../../../../examples/button/sizes.tsx"),
            view: |_, cx| stateless(sizes::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/button/with_an_icon.rs"),
            text: "The icon goes before the label. For a button with only an icon, use IconButton.",
            title: "With an icon",
            tsx: include_str!("../../../../examples/button/with_an_icon.tsx"),
            view: |_, cx| stateless(with_an_icon::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/button/loading.rs"),
            text: "The button ignores presses while it loads. Change the label to say what is happening.",
            title: "Loading",
            tsx: include_str!("../../../../examples/button/loading.tsx"),
            view: |_, cx| stateless(loading::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/button/joined_in_a_group.rs"),
            text: "Group joins related buttons, so neighbours share one border.",
            title: "Joined in a group",
            tsx: include_str!("../../../../examples/button/joined_in_a_group.tsx"),
            view: |_, cx| stateless(joined_in_a_group::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/button/full_width.rs"),
            text: "Use block for stacked actions.",
            title: "Full width",
            tsx: include_str!("../../../../examples/button/full_width.tsx"),
            view: |_, cx| stateless(full_width::example, cx),
        },
    ],
    instead: &[
        ("IconButton", "Only an icon, in a toolbar or a group."),
        ("Menu", "Several actions behind one button."),
        ("DownloadButton", "Saves a file, with progress and a retry."),
    ],
    keyboard: &[
        key(&["Enter", "Space"], "Presses the button."),
    ],
    mouse: &[],
    name: "button",
    playground: Some(playground::view),
    summary: "Triggers an action. Use one primary button per view and make the others secondary or ghost.",
};
