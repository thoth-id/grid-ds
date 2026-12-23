#[path = "../../../../examples/input_file/a_button.rs"]
mod a_button;
#[path = "../../../../examples/input_file/drop_zone.rs"]
mod drop_zone;
#[path = "../../../../examples/input_file/error_locked_and_disabled.rs"]
mod error_locked_and_disabled;
#[path = "../../../../examples/input_file/several_files_with_limits.rs"]
mod several_files_with_limits;
#[path = "../../../../examples/input_file/upload_progress.rs"]
mod upload_progress;
mod playground;

use super::{ApiPart, Doc, Example, api, field_rows, key, mouse, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "InputFile",
            note: "Made with InputFile::new(id). The app keeps the files. The system dialog does not filter by accept.",
            rows: &[
                api(
                    "accept",
                    &["IntoIterator<Item = impl AsRef<str>>"],
                    None,
                    "Extensions, types and families such as image/*.",
                ),
                api(
                    "button",
                    &["bool"],
                    Some("false"),
                    "A compact button with the file name instead of the drop zone.",
                ),
                api(
                    "default_rejected",
                    &["IntoIterator<Item = impl Into<SharedString>>"],
                    None,
                    "Messages of refused files to show at first.",
                ),
                field_rows::DISABLED,
                field_rows::ERROR,
                field_rows::HINT,
                field_rows::LABEL,
                api(
                    "locked",
                    &["bool"],
                    Some("false"),
                    "The button keeps focus but browsing, dropping and removing do nothing.",
                ),
                api(
                    "max_files",
                    &["usize"],
                    None,
                    "Most files with multiple.",
                ),
                api(
                    "max_size",
                    &["u64"],
                    None,
                    "Largest file, in bytes.",
                ),
                api(
                    "multiple",
                    &["bool"],
                    Some("false"),
                    "Holds several files.",
                ),
                api(
                    "on_value_change",
                    &["Fn(&Vec<PickedFile>, &mut Window, &mut App)"],
                    None,
                    "Runs with all the files after one is added or removed.",
                ),
                api(
                    "progress",
                    &["impl Into<SharedString>", "FileProgress"],
                    None,
                    "State of the upload of the file with this name.",
                ),
                api(
                    "value",
                    &["IntoIterator<Item = PickedFile>"],
                    None,
                    "The files held.",
                ),
            ],
        },
        ApiPart {
            name: "PickedFile",
            note: "A file the person chose, with the fields name, size and path.",
            rows: &[
                api(
                    "new",
                    &["impl Into<SharedString>", "u64"],
                    None,
                    "A file that is not on this computer, such as one already uploaded.",
                ),
                api(
                    "from_path",
                    &["impl Into<PathBuf>"],
                    None,
                    "The file at a path, or None.",
                ),
            ],
        },
        ApiPart {
            name: "FileProgress",
            note: "The state of one upload.",
            rows: &[
                api(
                    "done",
                    &[],
                    None,
                    "Shows Uploaded.",
                ),
                api(
                    "failed",
                    &[],
                    None,
                    "Shows Failed.",
                ),
                api(
                    "message",
                    &["impl Into<SharedString>"],
                    None,
                    "Replaces Uploaded or Failed.",
                ),
                api(
                    "uploading",
                    &["f32"],
                    None,
                    "A bar and a percentage from 0 to 100.",
                ),
            ],
        },
    ],
    donts: &[
        "Use it to upload on its own; start the upload when the value changes.",
    ],
    dos: &[
        "Say the limits in the hint before people pick a file.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_file/drop_zone.rs"),
            text: "The default: drop a file or browse for it.",
            title: "Drop zone",
            tsx: include_str!("../../../../examples/input_file/drop_zone.tsx"),
            view: drop_zone::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_file/a_button.rs"),
            text: "A compact button with the chosen file beside it.",
            title: "A button",
            tsx: include_str!("../../../../examples/input_file/a_button.tsx"),
            view: a_button::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_file/several_files_with_limits.rs"),
            text: "Files that break a limit are named and not added.",
            title: "Several files with limits",
            tsx: include_str!("../../../../examples/input_file/several_files_with_limits.tsx"),
            view: several_files_with_limits::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_file/upload_progress.rs"),
            text: "The app uploads and reports the state of each file.",
            title: "Upload progress",
            tsx: include_str!("../../../../examples/input_file/upload_progress.tsx"),
            view: upload_progress::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/input_file/error_locked_and_disabled.rs"),
            text: "A locked field keeps its files and focus.",
            title: "Error, locked and disabled",
            tsx: include_str!("../../../../examples/input_file/error_locked_and_disabled.tsx"),
            view: |_, cx| stateless(error_locked_and_disabled::example, cx),
        },
    ],
    instead: &[
        ("InputPhoto", "A photo taken with the camera."),
        ("DownloadButton", "To save a file."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to browse and to each remove button."),
        key(&["Enter", "Space"], "Opens the file dialog, or removes a file."),
    ],
    mouse: &[
        mouse(&["Drop"], "files", "Adds the files dropped on the area."),
    ],
    name: "input_file",
    playground: Some(playground::view),
    summary: "A field to pick or drop one or several files, with limits and upload progress.",
};
