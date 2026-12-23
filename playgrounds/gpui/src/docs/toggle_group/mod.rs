#[path = "../../../../examples/toggle_group/icon_items.rs"]
mod icon_items;
#[path = "../../../../examples/toggle_group/only_one_on.rs"]
mod only_one_on;
mod playground;
#[path = "../../../../examples/toggle_group/several_on.rs"]
mod several_on;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "ToggleGroup",
            note: "Made with ToggleGroup::new(id).",
            rows: &[
                api(
                    "items",
                    &["impl IntoIterator<Item = ToggleGroupItem>"],
                    None,
                    "The toggles, in order.",
                ),
                api(
                    "multiple",
                    &["bool"],
                    Some("true"),
                    "With false, at most one is on.",
                ),
                api(
                    "value",
                    &["impl IntoIterator<Item = impl Into<SharedString>>"],
                    None,
                    "The values that are on. The app owns them.",
                ),
                api(
                    "on_value_change",
                    &["Fn(&[SharedString], &mut Window, &mut App)"],
                    None,
                    "Gets every value that is on.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Accessible name of the group.",
                ),
                api("size", &["Size"], Some("Size::Md"), "Size of every item."),
            ],
        },
        ApiPart {
            name: "ToggleGroupItem",
            note: "Made with ToggleGroupItem::new(value, label).",
            rows: &[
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
                    "Draws only the icon. The label stays its name.",
                ),
                api(
                    "disabled",
                    &["bool"],
                    Some("false"),
                    "Dims the item and ignores clicks and keys.",
                ),
            ],
        },
    ],
    donts: &[
        "Use a single group when one must always be on; use SegmentedControl.",
        "Put actions that do not stay on in it.",
    ],
    dos: &[
        "Use it for filters and formatting options.",
        "Name the group with label.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/toggle_group/several_on.rs"),
            text: "Filters that add up. A disabled item cannot be turned on.",
            title: "Several on",
            tsx: include_str!("../../../../examples/toggle_group/several_on.tsx"),
            view: several_on::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/toggle_group/only_one_on.rs"),
            text: "At most one is on. Pressing the one that is on turns it off.",
            title: "Only one on",
            tsx: include_str!("../../../../examples/toggle_group/only_one_on.tsx"),
            view: only_one_on::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/toggle_group/icon_items.rs"),
            text: "Items with only an icon, each with a name for screen readers.",
            title: "Icon items",
            tsx: include_str!("../../../../examples/toggle_group/icon_items.tsx"),
            view: icon_items::example,
        },
    ],
    instead: &[
        ("SegmentedControl", "One of the options must always be on."),
        ("Toggle", "A single on or off button."),
        ("InputMultiSelect", "Many options to filter by."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the next item. Every item is a tab stop."),
        key(&["Enter", "Space"], "Turns the item on or off."),
    ],
    mouse: &[],
    name: "toggle_group",
    playground: Some(playground::view),
    summary: "Joined toggles. Several can be on, as in filters, or just one.",
};
