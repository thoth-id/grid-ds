#[path = "../../../../examples/card/actions_in_the_header.rs"]
mod actions_in_the_header;
#[path = "../../../../examples/card/only_content.rs"]
mod only_content;
mod playground;
#[path = "../../../../examples/card/with_a_footer.rs"]
mod with_a_footer;

use super::{ApiPart, Doc, Example, api, stateless};

const ANATOMY: &str = r#"Card::new()
    .child(
        CardHeader::new()
            .child(CardTitle::new(title))
            .child(CardDescription::new(description))
            .actions(actions),
    )
    .child(CardContent::new().child(body))
    .child(CardFooter::new().child(action))"#;

pub const DOC: Doc = Doc {
    anatomy: Some(ANATOMY),
    api: &[
        ApiPart {
            name: "Card",
            note: "Made with Card::new(). The parts are children, in the order written.",
            rows: &[api(
                "child",
                &["impl IntoElement"],
                None,
                "Adds a part: CardHeader, CardContent or CardFooter.",
            )],
        },
        ApiPart {
            name: "CardHeader",
            note: "Made with CardHeader::new().",
            rows: &[
                api(
                    "actions",
                    &["impl IntoElement"],
                    None,
                    "Buttons or a badge at the end of the row.",
                ),
                api(
                    "child",
                    &["impl IntoElement"],
                    None,
                    "Adds the title or the description.",
                ),
            ],
        },
        ApiPart {
            name: "CardTitle",
            note: "Made with CardTitle::new(text).",
            rows: &[api(
                "level",
                &["usize"],
                Some("3"),
                "Heading level screen readers announce, 2 to 6.",
            )],
        },
        ApiPart {
            name: "CardContent and CardFooter",
            note: "Made with new(). CardDescription::new(text) takes only its text.",
            rows: &[api("child", &["impl IntoElement"], None, "Adds content.")],
        },
    ],
    donts: &[
        "Nest cards.",
        "Add a coloured edge or a shadow.",
        "Leave content outside CardContent.",
    ],
    dos: &[
        "Keep one topic per card.",
        "Put the actions of the card in the footer.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/card/with_a_footer.rs"),
            text: "The footer sits on a surface background and holds the actions of the card.",
            title: "With a footer",
            tsx: include_str!("../../../../examples/card/with_a_footer.tsx"),
            view: |_, cx| stateless(with_a_footer::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/card/actions_in_the_header.rs"),
            text: "Actions go to the end of the header row, for a button or a badge.",
            title: "Actions in the header",
            tsx: include_str!("../../../../examples/card/actions_in_the_header.tsx"),
            view: |_, cx| stateless(actions_in_the_header::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/card/only_content.rs"),
            text: "Every part is optional.",
            title: "Only content",
            tsx: include_str!("../../../../examples/card/only_content.tsx"),
            view: |_, cx| stateless(only_content::example, cx),
        },
    ],
    instead: &[
        ("Group", "Several cards that share their lines, with GroupLayout::Grid."),
        ("Stat", "One metric and its change."),
        ("DataList", "The fields of one record."),
        ("List", "Rows of people or settings."),
    ],
    keyboard: &[],
    mouse: &[],
    name: "card",
    playground: Some(playground::view),
    summary: "Bordered container for a summary or a form, with a header, a body and a footer split by lines.",
};
