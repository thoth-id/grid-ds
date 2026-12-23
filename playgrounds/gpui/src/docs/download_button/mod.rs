#[path = "../../../../examples/download_button/failed_and_retried.rs"]
mod failed_and_retried;
mod playground;
#[path = "../../../../examples/download_button/save_a_file.rs"]
mod save_a_file;
#[path = "../../../../examples/download_button/with_progress.rs"]
mod with_progress;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "DownloadButton",
            note: "Made with DownloadButton::new(id). There is no href: the app gets the file in on_download.",
            rows: &[
                api(
                    "label",
                    &["impl Into<SharedString>"],
                    Some("\"Download\""),
                    "The idle label.",
                ),
                api(
                    "on_download",
                    &["Fn(&mut Window, &mut App) -> Task<DownloadOutcome>"],
                    None,
                    "Gets the file: Bytes to save them, Saved if the app saved it, or Failed.",
                ),
                api(
                    "filename",
                    &["impl Into<SharedString>"],
                    None,
                    "Name offered in the save dialog for Bytes.",
                ),
                api("progress", &["f32"], None, "0 to 100 while working."),
                api(
                    "size_label",
                    &["impl Into<SharedString>"],
                    None,
                    "Shown beside the label while idle.",
                ),
                api(
                    "error_text",
                    &["impl Into<SharedString>"],
                    Some("\"Download failed\""),
                    "Message shown after a failure.",
                ),
                api(
                    "auto_start",
                    &["bool"],
                    Some("false"),
                    "Starts once when the button first shows.",
                ),
                api(
                    "variant",
                    &["ButtonVariant"],
                    Some("ButtonVariant::Secondary"),
                    "As on Button.",
                ),
                api(
                    "tone",
                    &["ActionTone"],
                    Some("ActionTone::Neutral"),
                    "As on Button.",
                ),
                api("size", &["Size"], Some("Size::Md"), "As on Button."),
                api(
                    "disabled",
                    &["bool"],
                    Some("false"),
                    "Dims it and ignores clicks.",
                ),
            ],
        },
    ],
    donts: &[
        "Put technical details in the error message; log them.",
        "Use it for actions that save no file.",
    ],
    dos: &[
        "Put the file type and size in the size label for large files.",
        "Keep the error message short.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/download_button/save_a_file.rs"),
            text: "Returns the bytes, which the button asks where to save. The size label says what will arrive.",
            title: "Save a file",
            tsx: include_str!("../../../../examples/download_button/save_a_file.tsx"),
            view: |_, cx| stateless(save_a_file::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/download_button/with_progress.rs"),
            text: "Pass 0 to 100 while it works to draw a bar and a percentage.",
            title: "With progress",
            tsx: include_str!("../../../../examples/download_button/with_progress.tsx"),
            view: with_progress::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/download_button/failed_and_retried.rs"),
            text: "A failure shows a message and Retry. Here every other attempt fails.",
            title: "Failed and retried",
            tsx: include_str!("../../../../examples/download_button/failed_and_retried.tsx"),
            view: failed_and_retried::example,
        },
    ],
    instead: &[
        ("Button", "An action that saves no file."),
        ("IconButton", "A small action with only an icon."),
        ("Progress", "A long task that no button starts."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the button."),
        key(&["Enter", "Space"], "Starts the download, or tries again."),
    ],
    mouse: &[],
    name: "download_button",
    playground: Some(playground::view),
    summary: "A button that saves a file and shows what happened: working, done or failed with a retry.",
};
