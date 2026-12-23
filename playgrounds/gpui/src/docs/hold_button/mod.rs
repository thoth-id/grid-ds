#[path = "../../../../examples/hold_button/icon_only.rs"]
mod icon_only;
mod playground;
#[path = "../../../../examples/hold_button/push_to_talk.rs"]
mod push_to_talk;
#[path = "../../../../examples/hold_button/release_delay.rs"]
mod release_delay;

use super::{ApiPart, Doc, Example, api, key, mouse};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "HoldButton",
            note: "Made with HoldButton::new(id, label). The app owns pressed.",
            rows: &[
                api("pressed", &["bool"], Some("false"), "Whether it is on."),
                api(
                    "on_pressed_change",
                    &["Fn(bool, HoldHow, &mut Window, &mut App)"],
                    None,
                    "Gets the new state and why: Press, Latch, Hold or Cancel.",
                ),
                api(
                    "hold_threshold",
                    &["f64"],
                    Some("300.0"),
                    "Longest press, in ms, that still latches.",
                ),
                api(
                    "release_delay",
                    &["f64"],
                    Some("0.0"),
                    "Ms it stays on after a hold ends.",
                ),
                api(
                    "icon",
                    &["IconName"],
                    None,
                    "Material Symbols glyph before the label.",
                ),
                api(
                    "pressed_icon",
                    &["IconName"],
                    None,
                    "Replaces icon while pressed.",
                ),
                api(
                    "icon_only",
                    &["bool"],
                    Some("false"),
                    "Draws a square button. The label stays its name.",
                ),
                api(
                    "variant",
                    &["HoldButtonVariant"],
                    Some("HoldButtonVariant::Secondary"),
                    "Look when off.",
                ),
                api(
                    "tone",
                    &["ActionTone"],
                    Some("ActionTone::Neutral"),
                    "Danger fills it in the danger colour when pressed.",
                ),
                api("size", &["Size"], Some("Size::Md"), "As on Button."),
                api(
                    "disabled",
                    &["bool"],
                    Some("false"),
                    "Dims it and ignores pointer and keys.",
                ),
            ],
        },
    ],
    donts: &[
        "Use it for a setting.",
        "Hide how to hold it from keyboard users.",
    ],
    dos: &[
        "Show the state in text near the button, such as \"Live\".",
        "Name an icon-only button.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/hold_button/push_to_talk.rs"),
            text: "It turns on at once. A quick press latches it. A long press turns it off on release. From the keyboard, hold Space or Enter.",
            title: "Push to talk",
            tsx: include_str!("../../../../examples/hold_button/push_to_talk.tsx"),
            view: push_to_talk::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/hold_button/release_delay.rs"),
            text: "After a hold it stays on for 600ms, so the end of a word is not cut. Hold the pointer, Space or Enter.",
            title: "Release delay",
            tsx: include_str!("../../../../examples/hold_button/release_delay.tsx"),
            view: release_delay::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/hold_button/icon_only.rs"),
            text: "Square buttons with a name for screen readers. A disabled one cannot be held.",
            title: "Icon only",
            tsx: include_str!("../../../../examples/hold_button/icon_only.tsx"),
            view: icon_only::example,
        },
    ],
    instead: &[
        ("Toggle", "A state that nobody holds."),
        ("InputSwitch", "A setting that is on or off."),
        ("Button", "A single action."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the button. Leaving it ends a hold."),
        key(
            &["Enter", "Space"],
            "Keeps it on while held. A quick press latches it, and the next press turns it off.",
        ),
    ],
    mouse: &[
        mouse(&["Hold"], "", "Keeps it on until you let go."),
        mouse(&["Click"], "", "Latches it on. The next click turns it off."),
    ],
    name: "hold_button",
    playground: Some(playground::view),
    summary: "Tap it to latch on or off, or hold it to keep it on only while pressed: push to talk, hold to record.",
};
