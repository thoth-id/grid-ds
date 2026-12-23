#[path = "../../../../examples/skeleton/lines_of_text.rs"]
mod lines_of_text;
mod playground;
#[path = "../../../../examples/skeleton/swapped_for_the_content.rs"]
mod swapped_for_the_content;
#[path = "../../../../examples/skeleton/the_shape_of_a_row.rs"]
mod the_shape_of_a_row;

use super::{ApiPart, Doc, Example, api, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Skeleton",
            note: "Made with Skeleton::new(). It is hidden from screen readers.",
            rows: &[
                api(
                    "height",
                    &["impl Into<DefiniteLength>"],
                    Some("px(16.0)"),
                    "The height.",
                ),
                api(
                    "width",
                    &["impl Into<Length>"],
                    Some("relative(1.0)"),
                    "The width.",
                ),
            ],
        },
    ],
    donts: &["Use it for actions.", "Use it for waits under 300ms."],
    dos: &["Match the real layout."],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/skeleton/lines_of_text.rs"),
            text: "Vary the widths, as real text does.",
            title: "Lines of text",
            tsx: include_str!("../../../../examples/skeleton/lines_of_text.tsx"),
            view: |_, cx| stateless(lines_of_text::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/skeleton/the_shape_of_a_row.rs"),
            text: "Match the real layout, so nothing jumps when the content arrives.",
            title: "The shape of a row",
            tsx: include_str!("../../../../examples/skeleton/the_shape_of_a_row.tsx"),
            view: |_, cx| stateless(the_shape_of_a_row::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/skeleton/swapped_for_the_content.rs"),
            text: "The blocks have the place of the values until they arrive.",
            title: "Swapped for the content",
            tsx: include_str!("../../../../examples/skeleton/swapped_for_the_content.tsx"),
            view: swapped_for_the_content::example,
        },
    ],
    instead: &[
        ("Spinner", "A short wait without a known shape."),
        ("Progress", "A task with a known length."),
        ("EmptyState", "Nothing to show yet."),
    ],
    keyboard: &[],
    mouse: &[],
    name: "skeleton",
    playground: Some(playground::view),
    summary: "A flat block that holds the place of content while it loads.",
};
