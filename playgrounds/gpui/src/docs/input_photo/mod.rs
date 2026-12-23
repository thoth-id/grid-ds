#[path = "../../../../examples/input_photo/a_photo_already_taken.rs"]
mod a_photo_already_taken;
#[path = "../../../../examples/input_photo/locked_after_review.rs"]
mod locked_after_review;
mod playground;
#[path = "../../../../examples/input_photo/take_a_photo.rs"]
mod take_a_photo;

use super::{ApiPart, Doc, Example, api, field_rows, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "InputPhoto",
            note: "Made with InputPhoto::new(id). A GPUI app has no camera preview, so \"Take \
                   photo\" opens the system dialog for an image file.",
            rows: &[
                field_rows::DISABLED,
                field_rows::ERROR,
                field_rows::HINT,
                field_rows::LABEL,
                api(
                    "locked",
                    &["bool"],
                    Some("false"),
                    "Shows the photo, but it cannot be retaken or removed.",
                ),
                api(
                    "on_value_change",
                    &["Fn(&Option<PickedFile>, &mut Window, &mut App)"],
                    None,
                    "Runs with the photo chosen, and with None when it is removed.",
                ),
                api(
                    "value",
                    &["Option<PickedFile>"],
                    None,
                    "The photo. One without a path shows as a message.",
                ),
            ],
        },
        ApiPart {
            name: "PickedFile",
            note: "Made with PickedFile::from_path(path), or PickedFile::new(name, size).",
            rows: &[
                api("name", &["SharedString"], None, "Name of the file."),
                api("size", &["u64"], None, "Size in bytes."),
                api(
                    "path",
                    &["Option<PathBuf>"],
                    None,
                    "Where it is on this computer.",
                ),
            ],
        },
    ],
    donts: &["Rely on it alone when the person has no picture yet. Offer InputFile too."],
    dos: &[
        "Say what the photo is for in hint.",
        "Check the file on the server.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_photo/take_a_photo.rs"),
            text: "Take photo opens the dialog for an image file.",
            title: "Take a photo",
            tsx: include_str!("../../../../examples/input_photo/take_a_photo.tsx"),
            view: take_a_photo::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_photo/a_photo_already_taken.rs"),
            text: "With a value the photo can be retaken or removed. This one is a sample picture.",
            title: "A photo already taken",
            tsx: include_str!("../../../../examples/input_photo/a_photo_already_taken.tsx"),
            view: a_photo_already_taken::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_photo/locked_after_review.rs"),
            text: "A locked field shows the photo, but cannot change it.",
            title: "Locked after review",
            tsx: include_str!("../../../../examples/input_photo/locked_after_review.tsx"),
            view: |_, cx| stateless(locked_after_review::example, cx),
        },
    ],
    instead: &[("InputFile", "A file or picture the person already has.")],
    keyboard: &[
        key(&["Tab"], "Moves between the buttons."),
        key(
            &["Enter", "Space"],
            "Presses the focused button: take, retake or remove.",
        ),
    ],
    mouse: &[],
    name: "input_photo",
    playground: Some(playground::view),
    summary: "A photo in a 4 to 3 frame, taken with the camera in React and chosen as a file here.",
};
