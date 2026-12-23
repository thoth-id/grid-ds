#[path = "../../../../examples/card_grid/metric_tiles.rs"]
mod metric_tiles;
mod playground;
#[path = "../../../../examples/card_grid/settings_sections.rs"]
mod settings_sections;

use super::{ApiPart, Doc, Example, api, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "CardGrid",
            note: "Made with CardGrid::new(id).",
            rows: &[
                api("child", &["impl IntoElement"], None, "Adds a card."),
                api(
                    "min_width",
                    &["Pixels"],
                    Some("200px"),
                    "Narrowest column before the cards wrap.",
                ),
            ],
        },
    ],
    donts: &[
        "Mix cards of very different heights in one row. Split them into two grids.",
    ],
    dos: &[
        "Use it for metric tiles, settings sections and galleries.",
    ],
    examples: &[
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/card_grid/metric_tiles.rs"),
            text: "One number per card, with a badge for the change.",
            title: "Metric tiles",
            tsx: include_str!("../../../../examples/card_grid/metric_tiles.tsx"),
            view: |_, cx| stateless(metric_tiles::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/card_grid/settings_sections.rs"),
            text: "Sections of the same height, each with its own action.",
            title: "Settings sections",
            tsx: include_str!("../../../../examples/card_grid/settings_sections.tsx"),
            view: |_, cx| stateless(settings_sections::example, cx),
        },
    ],
    instead: &[
        ("Card", "One container on its own."),
        ("Stat", "One metric and its change."),
        ("DataList", "The fields of one record."),
        ("Table", "Records to compare and sort."),
    ],
    keyboard: &[],
    mouse: &[],
    name: "card_grid",
    playground: Some(playground::view),
    summary: "Cards in a responsive grid where neighbours share one border line instead of gaps.",
};
