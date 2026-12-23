#[path = "../../../../examples/group/a_field_and_a_button.rs"]
mod a_field_and_a_button;
#[path = "../../../../examples/group/actions_side_by_side.rs"]
mod actions_side_by_side;
mod playground;
#[path = "../../../../examples/group/stacked.rs"]
mod stacked;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Group",
            note: "Made with Group::new(id). Controls are children.",
            rows: &[
                api(
                    "child",
                    &["impl IntoElement"],
                    None,
                    "A button, a field or another control with a 1px border.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Accessible name of the group.",
                ),
                api(
                    "orientation",
                    &["Orientation"],
                    Some("Orientation::Horizontal"),
                    "Side by side or stacked.",
                ),
            ],
        },
    ],
    donts: &[
        "Put labelled fields in a horizontal group; labels break the shared edge.",
        "Join controls that are not related.",
    ],
    dos: &[
        "Use it for segmented choices and search plus button.",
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
    ],
    instead: &[
        ("ToggleGroup", "Buttons that stay pressed."),
        ("SegmentedControl", "Exactly one choice is on."),
        ("Toolbar", "Many controls as one tab stop."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the next control. Each one is a tab stop."),
        key(&["Enter", "Space"], "Presses a button."),
    ],
    mouse: &[],
    name: "group",
    playground: Some(playground::view),
    summary: "Joins neighbouring controls so they share one border line.",
};
