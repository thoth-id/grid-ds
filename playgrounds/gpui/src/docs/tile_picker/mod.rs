#[path = "../../../../examples/tile_picker/icon_picker.rs"]
mod icon_picker;
#[path = "../../../../examples/tile_picker/one_choice.rs"]
mod one_choice;
mod playground;
#[path = "../../../../examples/tile_picker/several_choices.rs"]
mod several_choices;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "TilePicker",
            note: "Made with TilePicker::new(id). There is no form binding.",
            rows: &[
                api(
                    "items",
                    &["impl IntoIterator<Item = TileItem>"],
                    None,
                    "The tiles, in order.",
                ),
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    None,
                    "Accessible name of the group.",
                ),
                api(
                    "multiple",
                    &["bool"],
                    Some("false"),
                    "Whether several can be picked.",
                ),
                api(
                    "value",
                    &["impl IntoIterator<Item = impl Into<SharedString>>"],
                    None,
                    "The picked values. The app owns them.",
                ),
                api(
                    "on_value_change",
                    &["Fn(&[SharedString], &mut Window, &mut App)"],
                    None,
                    "Gets every picked value.",
                ),
                api("columns", &["usize"], Some("3"), "Tiles per row."),
                api(
                    "aspect",
                    &["f32"],
                    Some("16.0 / 10.0"),
                    "Width over height of the picture area.",
                ),
                api(
                    "size",
                    &["Size"],
                    Some("Size::Md"),
                    "Sm and Lg show only the icon.",
                ),
                api(
                    "locked",
                    &["bool"],
                    Some("false"),
                    "Keeps focus and ignores clicks and keys.",
                ),
                api("disabled", &["bool"], Some("false"), "Disables every tile."),
            ],
        },
        ApiPart {
            name: "TileItem",
            note: "Made with TileItem::new(value, label).",
            rows: &[
                api(
                    "description",
                    &["impl Into<SharedString>"],
                    None,
                    "A short line under the title.",
                ),
                api("icon", &["IconName"], None, "Icon in the picture area."),
                api(
                    "image",
                    &["impl Into<ImageSource>"],
                    None,
                    "A picture that covers the area.",
                ),
                api(
                    "preview",
                    &["impl IntoElement"],
                    None,
                    "Any element, drawn in the picture area.",
                ),
                api(
                    "disabled",
                    &["bool"],
                    Some("false"),
                    "The tile cannot be picked.",
                ),
            ],
        },
    ],
    donts: &[
        "Use it for more than about 30 tiles.",
        "Use it for options that need only text.",
    ],
    dos: &[
        "Show a real preview of what each tile picks.",
        "Keep captions to a few words.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/tile_picker/one_choice.rs"),
            text: "One tile is picked. A disabled one cannot be.",
            title: "One choice",
            tsx: include_str!("../../../../examples/tile_picker/one_choice.tsx"),
            view: one_choice::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/tile_picker/several_choices.rs"),
            text: "With multiple, any number can be picked.",
            title: "Several choices",
            tsx: include_str!("../../../../examples/tile_picker/several_choices.tsx"),
            view: several_choices::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/tile_picker/icon_picker.rs"),
            text: "Size sm draws square cells with only the icon. The label names each one.",
            title: "Icon picker",
            tsx: include_str!("../../../../examples/tile_picker/icon_picker.tsx"),
            view: icon_picker::example,
        },
    ],
    instead: &[
        ("InputRadio", "One option that needs only text."),
        ("InputCheckbox", "Several options that need only text."),
        ("InputCombobox", "More than about 30 options."),
        ("Pad", "Firing an action rather than picking."),
    ],
    keyboard: &[
        key(&["Tab"], "Enters on the picked tile and leaves the group."),
        key(
            &["Left", "Right"],
            "Move between tiles, wrapping around. With one choice they also pick.",
        ),
        key(&["Up", "Down"], "Move between rows. With one choice they also pick."),
        key(&["Home"], "Moves to the first tile. With one choice it also picks."),
        key(&["End"], "Moves to the last tile. With one choice it also picks."),
        key(&["Enter", "Space"], "Picks the tile."),
    ],
    mouse: &[],
    name: "tile_picker",
    playground: Some(playground::view),
    summary: "Selectable tiles with a picture, a title and a caption, for a window, a source, a theme or an icon.",
};
