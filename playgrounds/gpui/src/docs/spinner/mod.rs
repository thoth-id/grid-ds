#[path = "../../../../examples/spinner/in_a_loading_panel.rs"]
mod in_a_loading_panel;
mod playground;
#[path = "../../../../examples/spinner/sizes.rs"]
mod sizes;
#[path = "../../../../examples/spinner/with_visible_text.rs"]
mod with_visible_text;

use super::{ApiPart, Doc, Example, api, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Spinner",
            note: "Made with Spinner::new(id).",
            rows: &[
                api(
                    "color",
                    &["Hsla"],
                    None,
                    "Defaults to the text colour of the parent. GPUI only.",
                ),
                api(
                    "decorative",
                    &[],
                    None,
                    "Hides it from screen readers, when text next to it says what is loading.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    Some("\"Loading\""),
                    "What screen readers announce.",
                ),
                api(
                    "size",
                    &["Size"],
                    Some("Size::Md"),
                    "12, 16 or 24px.",
                ),
            ],
        },
    ],
    donts: &["Use it for content with a known shape. Show Skeleton blocks instead."],
    dos: &["Show it after about 300ms.", "Say what is loading."],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/spinner/sizes.rs"),
            text: "sm fits in controls and lg fills a page or a panel.",
            title: "Sizes",
            tsx: include_str!("../../../../examples/spinner/sizes.tsx"),
            view: |_, cx| stateless(sizes::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/spinner/with_visible_text.rs"),
            text: "When text says what is loading, the spinner is hidden from screen readers.",
            title: "With visible text",
            tsx: include_str!("../../../../examples/spinner/with_visible_text.tsx"),
            view: |_, cx| stateless(with_visible_text::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/spinner/in_a_loading_panel.rs"),
            text: "On its own, label says what is loading.",
            title: "In a loading panel",
            tsx: include_str!("../../../../examples/spinner/in_a_loading_panel.tsx"),
            view: |_, cx| stateless(in_a_loading_panel::example, cx),
        },
    ],
    instead: &[
        ("Skeleton", "Content with a known shape."),
        ("Progress", "A task with a known length."),
        ("Button", "A button that is working: set loading."),
    ],
    keyboard: &[],
    mouse: &[],
    name: "spinner",
    playground: Some(playground::view),
    summary: "Four squares that light up in turn, to show that something is in progress.",
};
