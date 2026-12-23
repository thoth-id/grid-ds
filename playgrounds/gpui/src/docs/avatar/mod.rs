#[path = "../../../../examples/avatar/in_a_list.rs"]
mod in_a_list;
mod playground;
#[path = "../../../../examples/avatar/sizes.rs"]
mod sizes;
#[path = "../../../../examples/avatar/with_a_picture.rs"]
mod with_a_picture;
#[path = "../../../../examples/avatar/without_a_picture.rs"]
mod without_a_picture;

use super::{ApiPart, Doc, Example, api, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "Avatar",
            note: "Made with Avatar::new().",
            rows: &[
                api(
                    "name",
                    &["impl Into<SharedString>"],
                    None,
                    "Gives the initials and the accessible name, \"Avatar\" when missing.",
                ),
                api(
                    "size",
                    &["Size"],
                    Some("Size::Md"),
                    "24, 32 or 40px.",
                ),
                api(
                    "src",
                    &["impl Into<ImageSource>"],
                    None,
                    "The picture. It falls back to the initials if it fails.",
                ),
            ],
        },
    ],
    donts: &["Round it. Grid keeps avatars square."],
    dos: &["Use the same size in a list.", "Set the name: it gives the initials and the accessible name."],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/avatar/sizes.rs"),
            text: "sm is 24px, md is 32px and lg is 40px.",
            title: "Sizes",
            tsx: include_str!("../../../../examples/avatar/sizes.tsx"),
            view: |_, cx| stateless(sizes::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/avatar/with_a_picture.rs"),
            text: "A picture that fails to load falls back to the initials, as the second one does.",
            title: "With a picture",
            tsx: include_str!("../../../../examples/avatar/with_a_picture.tsx"),
            view: |_, cx| stateless(with_a_picture::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/avatar/without_a_picture.rs"),
            text: "The initials of up to two words, or a person icon without a name.",
            title: "Without a picture",
            tsx: include_str!("../../../../examples/avatar/without_a_picture.tsx"),
            view: |_, cx| stateless(without_a_picture::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/avatar/in_a_list.rs"),
            text: "Use it at the start of a row, next to the name.",
            title: "In a list",
            tsx: include_str!("../../../../examples/avatar/in_a_list.tsx"),
            view: |_, cx| stateless(in_a_list::example, cx),
        },
    ],
    instead: &[
        ("Icon", "To stand for a kind of thing, not a person."),
        ("Badge", "To name a role or a status."),
    ],
    keyboard: &[],
    mouse: &[],
    name: "avatar",
    playground: Some(playground::view),
    summary: "A square picture of a person or team, with initials when there is no picture.",
};
