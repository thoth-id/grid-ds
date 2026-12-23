#[path = "../../../../examples/toggle/controlled.rs"]
mod controlled;
#[path = "../../../../examples/toggle/icon_only.rs"]
mod icon_only;
mod playground;
#[path = "../../../../examples/toggle/with_a_label.rs"]
mod with_a_label;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Toggle",
            note: "Made with Toggle::new(id, label). The label is the name of an icon-only toggle.",
            rows: &[
                api(
                    "pressed",
                    &["bool"],
                    Some("false"),
                    "The app owns the value.",
                ),
                api(
                    "on_pressed_change",
                    &["Fn(bool, &mut Window, &mut App)"],
                    None,
                    "Runs when the user turns it on or off.",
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
                    "Draws a square button with the icon only.",
                ),
                api(
                    "size",
                    &["Size"],
                    Some("Size::Md"),
                    "Height and padding. The density changes what Md means.",
                ),
                api(
                    "disabled",
                    &["bool"],
                    Some("false"),
                    "Dims it and ignores clicks and keys.",
                ),
                api(
                    "divided",
                    &["Axis"],
                    None,
                    "Draws a divider on its leading edge when pressed, after another pressed toggle in a Toolbar.",
                ),
            ],
        },
    ],
    donts: &[
        "Use it for a setting that is saved; use InputSwitch.",
        "Change the label with the state.",
    ],
    dos: &[
        "Use it for view options in toolbars.",
        "Name an icon-only toggle.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/toggle/with_a_label.rs"),
            text: "Each toggle is on or off by itself. A disabled one cannot be pressed.",
            title: "With a label",
            tsx: include_str!("../../../../examples/toggle/with_a_label.tsx"),
            view: with_a_label::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/toggle/icon_only.rs"),
            text: "A square button. Give it a name, which screen readers say.",
            title: "Icon only",
            tsx: include_str!("../../../../examples/toggle/icon_only.tsx"),
            view: icon_only::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/toggle/controlled.rs"),
            text: "The app owns the value and shows it next to the button.",
            title: "Controlled",
            tsx: include_str!("../../../../examples/toggle/controlled.tsx"),
            view: controlled::example,
        },
    ],
    instead: &[
        ("InputSwitch", "A setting that is on or off."),
        ("ToggleGroup", "Related toggles joined together."),
        ("HoldButton", "On only while it is held, such as push to talk."),
        ("Button", "An action that does not stay on."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the toggle."),
        key(&["Enter", "Space"], "Turns it on or off."),
    ],
    mouse: &[],
    name: "toggle",
    playground: Some(playground::view),
    summary: "A button that stays pressed or not, for view options in a toolbar.",
};
