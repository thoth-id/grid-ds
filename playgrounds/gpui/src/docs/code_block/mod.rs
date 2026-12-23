#[path = "../../../../examples/code_block/a_command.rs"]
mod a_command;
#[path = "../../../../examples/code_block/a_file_with_line_numbers.rs"]
mod a_file_with_line_numbers;
#[path = "../../../../examples/code_block/a_height_limit.rs"]
mod a_height_limit;
mod playground;
#[path = "../../../../examples/code_block/wrapped_long_lines.rs"]
mod wrapped_long_lines;

use super::{ApiPart, Doc, Example, api, key, stateless};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[
        ApiPart {
            name: "CodeBlock",
            note: "Made with CodeBlock::new(id, code).",
            rows: &[
                api(
                    "copy",
                    &["bool"],
                    Some("true"),
                    "Shows the Copy button.",
                ),
                api(
                    "line_numbers",
                    &["bool"],
                    Some("false"),
                    "Numbers the lines.",
                ),
                api(
                    "max_height",
                    &["Pixels"],
                    None,
                    "Height past which the code scrolls.",
                ),
                api(
                    "title",
                    &["impl Into<SharedString>"],
                    None,
                    "The file name. It also names the code for screen readers.",
                ),
                api(
                    "wrap",
                    &["bool"],
                    Some("false"),
                    "Wraps long lines instead of scrolling sideways.",
                ),
            ],
        },
    ],
    donts: &["Use it to edit code. Use CodeEditor."],
    dos: &["Use Code for code inside a sentence."],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/code_block/a_command.rs"),
            text: "Without a title the head holds only the Copy button.",
            title: "A command",
            tsx: include_str!("../../../../examples/code_block/a_command.tsx"),
            view: |_, cx| stateless(a_command::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/code_block/a_file_with_line_numbers.rs"),
            text: "Line numbers are not copied.",
            title: "A file with line numbers",
            tsx: include_str!("../../../../examples/code_block/a_file_with_line_numbers.tsx"),
            view: |_, cx| stateless(a_file_with_line_numbers::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/code_block/wrapped_long_lines.rs"),
            text: "wrap breaks long lines, and a wrapped line keeps one number.",
            title: "Wrapped long lines",
            tsx: include_str!("../../../../examples/code_block/wrapped_long_lines.tsx"),
            view: |_, cx| stateless(wrapped_long_lines::example, cx),
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/code_block/a_height_limit.rs"),
            text: "Past the height, the code scrolls.",
            title: "A height limit",
            tsx: include_str!("../../../../examples/code_block/a_height_limit.tsx"),
            view: |_, cx| stateless(a_height_limit::example, cx),
        },
    ],
    instead: &[
        ("CodeEditor", "The user edits the code."),
        ("LogView", "A streaming log."),
    ],
    keyboard: &[
        key(&["Tab"], "Moves to the Copy button and to the code."),
        key(&["Enter", "Space"], "On the button, copies the code."),
        key(&["Arrow keys"], "Scroll the focused code."),
        key(&["PageUp", "PageDown"], "Scroll the focused code by a screen."),
        key(&["Home", "End"], "Scroll to the start or the end."),
    ],
    mouse: &[],
    name: "code_block",
    playground: Some(playground::view),
    summary: "Code to read, with an optional file name, line numbers and a copy button. It has no syntax colouring.",
};
