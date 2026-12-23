#[path = "../../../../examples/icon/colour_from_the_text.rs"]
mod colour_from_the_text;
#[path = "../../../../examples/icon/in_controls.rs"]
mod in_controls;
mod playground;
#[path = "../../../../examples/icon/sizes.rs"]
mod sizes;

use super::{ApiPart, Doc, Example, api, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Icon",
            note: "Made with Icon::new(name). Only the names of IconName exist.",
            rows: &[
                api(
                    "size",
                    &["Pixels"],
                    Some("px(16.0)"),
                    "Width, height and font size.",
                ),
            ],
        },
    ],
    donts: &["Use status colours outside status components.", "Use emoji as icons."],
    dos: &["Put a label on the control around an icon that has no text."],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/icon/sizes.rs"),
            text: "16px inside controls, 20px in navigation.",
            title: "Sizes",
            tsx: include_str!("../../../../examples/icon/sizes.tsx"),
            view: |_, cx| stateless(sizes::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/icon/colour_from_the_text.rs"),
            text: "It takes the text colour, ink or ink-muted.",
            title: "Colour from the text",
            tsx: include_str!("../../../../examples/icon/colour_from_the_text.tsx"),
            view: |_, cx| stateless(colour_from_the_text::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/icon/in_controls.rs"),
            text: "Put the label on the control: the icon is hidden from screen readers.",
            title: "In controls",
            tsx: include_str!("../../../../examples/icon/in_controls.tsx"),
            view: |_, cx| stateless(in_controls::example, cx),
        },
    ],
    instead: &[
        ("IconButton", "An action shown as an icon."),
        ("Avatar", "A person or a team."),
    ],
    keyboard: &[],
    mouse: &[],
    name: "icon",
    playground: Some(playground::view),
    summary: "A Material Symbols Sharp glyph in the colour of the text around it.",
};
