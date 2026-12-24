#[path = "../../../../examples/group/a_field_and_a_button.rs"]
mod a_field_and_a_button;
#[path = "../../../../examples/group/actions_side_by_side.rs"]
mod actions_side_by_side;
mod playground;
#[path = "../../../../examples/group/metric_tiles.rs"]
mod metric_tiles;
#[path = "../../../../examples/group/settings_sections.rs"]
mod settings_sections;
#[path = "../../../../examples/group/stacked.rs"]
mod stacked;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Group",
            note: "Made with Group::new(id). Controls and cells are children.",
            rows: &[
                api(
                    "child",
                    &["impl IntoElement"],
                    None,
                    "A control with a 1px border, such as a button or a field. In a grid: a Card, a Stat or another cell.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Accessible name of the group.",
                ),
                api(
                    "layout",
                    &["GroupLayout"],
                    Some("GroupLayout::Horizontal"),
                    "Controls side by side or stacked, or a grid of cells in equal columns.",
                ),
                api(
                    "min_width",
                    &["Pixels"],
                    Some("200px"),
                    "In a grid: narrowest column before the cells wrap.",
                ),
                api(
                    "pads",
                    &["impl IntoIterator<Item = Pad>"],
                    None,
                    "Adds pads that are one tab stop, with arrow keys between them.",
                ),
            ],
        },
    ],
    donts: &[
        "Put labelled fields in a horizontal group; labels break the shared edge.",
        "Join controls that are not related.",
        "Mix cells of very different heights in one row of a grid. Split them into two groups.",
    ],
    dos: &[
        "Use it for segmented choices and search plus button.",
        "Use GroupLayout::Grid for metric tiles, settings sections, soundboards and galleries.",
        "Name the group with label.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/group/a_field_and_a_button.rs"),
            text: "A search box and its action read as one control.",
            title: "A field and a button",
            tsx: include_str!("../../../../examples/group/a_field_and_a_button.tsx"),
            view: a_field_and_a_button::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/group/actions_side_by_side.rs"),
            text: "Related actions that move through the same thing.",
            title: "Actions side by side",
            tsx: include_str!("../../../../examples/group/actions_side_by_side.tsx"),
            view: |_, cx| stateless(actions_side_by_side::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/group/stacked.rs"),
            text: "A vertical group for related actions.",
            title: "Stacked",
            tsx: include_str!("../../../../examples/group/stacked.tsx"),
            view: |_, cx| stateless(stacked::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/group/metric_tiles.rs"),
            text: "A grid of cards, one number each, with a badge for the change.",
            title: "Metric tiles",
            tsx: include_str!("../../../../examples/group/metric_tiles.tsx"),
            view: |_, cx| stateless(metric_tiles::example, cx),
        },
        Example {
            is_wide: true,
            rust: include_str!("../../../../examples/group/settings_sections.rs"),
            text: "A grid of sections of the same height, each with its own action.",
            title: "Settings sections",
            tsx: include_str!("../../../../examples/group/settings_sections.tsx"),
            view: |_, cx| stateless(settings_sections::example, cx),
        },
    ],
    instead: &[
        ("ToggleGroup", "Buttons that stay pressed."),
        ("SegmentedControl", "Exactly one choice is on."),
        ("DataList", "The fields of one record."),
        ("Toolbar", "Many controls as one tab stop."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the next control. Each one is a tab stop, but all the pads are one."),
        key(&["Enter", "Space"], "Presses a button."),
        key(&["Left", "Right", "Up", "Down", "Home", "End"], "Move between the pads of the group."),
    ],
    mouse: &[],
    name: "group",
    playground: Some(playground::view),
    summary: "Joins neighbouring controls or cells so they share one border line, in a row, a column or a grid.",
};
