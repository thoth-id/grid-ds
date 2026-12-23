#[path = "../../../../examples/data_list/a_record.rs"]
mod a_record;
#[path = "../../../../examples/data_list/badges_and_figures.rs"]
mod badges_and_figures;
#[path = "../../../../examples/data_list/in_a_card.rs"]
mod in_a_card;

use super::{ApiPart, Doc, Example, api, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "DataList",
            note: "Made with DataList::new().",
            rows: &[
                api(
                    "item",
                    &["impl Into<SharedString>", "impl IntoElement"],
                    None,
                    "Adds a row with a label and a value.",
                ),
            ],
        },
    ],
    donts: &["Use it for data that people compare across records. Use Table."],
    dos: &["Keep labels short and in the same order across records."],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/data_list/a_record.rs"),
            text: "Keep labels short and in the same order across records.",
            title: "A record",
            tsx: include_str!("../../../../examples/data_list/a_record.tsx"),
            view: |_, cx| stateless(a_record::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/data_list/badges_and_figures.rs"),
            text: "A value can be any element.",
            title: "Badges and figures",
            tsx: include_str!("../../../../examples/data_list/badges_and_figures.tsx"),
            view: |_, cx| stateless(badges_and_figures::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/data_list/in_a_card.rs"),
            text: "It sits well in the content of a card.",
            title: "In a card",
            tsx: include_str!("../../../../examples/data_list/in_a_card.tsx"),
            view: |_, cx| stateless(in_a_card::example, cx),
        },
    ],
    instead: &[
        ("Table", "People compare the values across records."),
        ("List", "Rows of people or settings."),
        ("Stat", "One metric and its change."),
    ],
    keyboard: &[],
    mouse: &[],
    name: "data_list",
    playground: None,
    summary: "Label and value pairs of one record, one per row.",
};
