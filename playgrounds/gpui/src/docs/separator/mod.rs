#[path = "../../../../examples/separator/between_groups.rs"]
mod between_groups;
#[path = "../../../../examples/separator/between_links.rs"]
mod between_links;
mod playground;

use super::{ApiPart, Doc, Example, api, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Separator",
            note: "Made with Separator::new(). Screen readers do not announce it.",
            rows: &[
                api("orientation", &["Orientation"], Some("Horizontal"), "Direction of the line."),
            ],
        },
    ],
    donts: &[
        "Stack it next to a border. One line is enough.",
    ],
    dos: &[
        "Use it between groups of content in one surface.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/separator/between_groups.rs"),
            text: "A horizontal line between groups in one surface.",
            title: "Between groups",
            tsx: include_str!("../../../../examples/separator/between_groups.tsx"),
            view: |_, cx| stateless(between_groups::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/separator/between_links.rs"),
            text: "A vertical line stretches to the height of its row.",
            title: "Between links",
            tsx: include_str!("../../../../examples/separator/between_links.tsx"),
            view: |_, cx| stateless(between_links::example, cx),
        },
    ],
    instead: &[
        ("Card", "Groups that need a border of their own."),
        ("Accordion", "Groups that open and close."),
        ("List", "Rows, which are already split by lines."),
    ],
    keyboard: &[],
    mouse: &[],
    name: "separator",
    playground: Some(playground::view),
    summary: "A 1px line between groups of content, horizontal or vertical.",
};
