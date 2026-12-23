#[path = "../../../../examples/code_editor/a_config_file.rs"]
mod a_config_file;
#[path = "../../../../examples/code_editor/a_wrong_line.rs"]
mod a_wrong_line;
#[path = "../../../../examples/code_editor/highlighted_comments.rs"]
mod highlighted_comments;
mod playground;
#[path = "../../../../examples/code_editor/read_only.rs"]
mod read_only;

use super::{ApiPart, Doc, Example, api, key};

pub const DOC: Doc = Doc {
    anatomy: None,
    api: &[ApiPart {
        name: "CodeEditor",
        note: "Made with CodeEditor::new(id, &state), after CodeEditor::state(value, window, cx). \
               Read the text with state.read(cx).value().",
        rows: &[
            api(
                "label",
                &["impl Into<SharedString>"],
                None,
                "Label above the field.",
            ),
            api(
                "title",
                &["impl Into<SharedString>"],
                None,
                "File name in the head.",
            ),
            api(
                "hint",
                &["impl Into<SharedString>"],
                None,
                "Help text under the field.",
            ),
            api(
                "error",
                &["impl Into<SharedString>"],
                None,
                "Replaces the hint and turns the border danger.",
            ),
            api("error_line", &["usize"], None, "Line, from 1, marked as wrong."),
            api(
                "highlight",
                &["Fn(&str) -> Vec<(Range<usize>, CodeTone)>"],
                None,
                "Colours byte ranges of the text in neutral tones.",
            ),
            api(
                "copy",
                &["bool"],
                Some("true"),
                "Shows the Copy button in the head.",
            ),
            api(
                "line_numbers",
                &["bool"],
                Some("true"),
                "Numbers the lines in a gutter.",
            ),
            api(
                "min_rows",
                &["usize"],
                Some("4"),
                "Lines shown while the text is short.",
            ),
            api(
                "max_rows",
                &["usize"],
                Some("1000"),
                "The field grows up to this many lines, then scrolls.",
            ),
            api(
                "locked",
                &["bool"],
                Some("false"),
                "Readable and copyable, but not editable.",
            ),
            api(
                "disabled",
                &["bool"],
                Some("false"),
                "Greyed, with no editing, copying or focus.",
            ),
        ],
    }],
    donts: &[
        "Use it for prose; use Input.",
        "Use it to show code that nobody edits; use CodeBlock.",
    ],
    dos: &[
        "Put the file name in title.",
        "Give error_line together with an error that says what is wrong.",
        "Say in the hint how to leave the field when the editor is the main thing on the page.",
    ],
    examples: &[
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/code_editor/a_config_file.rs"),
            text: "Tab indents, so the hint says how to leave: Esc, then Tab.",
            title: "A config file",
            tsx: include_str!("../../../../examples/code_editor/a_config_file.tsx"),
            view: a_config_file::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/code_editor/a_wrong_line.rs"),
            text: "The line is marked in the gutter and behind the text.",
            title: "A wrong line",
            tsx: include_str!("../../../../examples/code_editor/a_wrong_line.tsx"),
            view: a_wrong_line::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/code_editor/highlighted_comments.rs"),
            text: "highlight colours the text in neutral tones. The library has no highlighter.",
            title: "Highlighted comments",
            tsx: include_str!("../../../../examples/code_editor/highlighted_comments.tsx"),
            view: highlighted_comments::example,
        },
        Example {
            is_wide: false,
            rust: include_str!("../../../../examples/code_editor/read_only.rs"),
            text: "A locked editor keeps focus and can be copied.",
            title: "Read only",
            tsx: include_str!("../../../../examples/code_editor/read_only.tsx"),
            view: read_only::example,
        },
    ],
    instead: &[
        ("Input", "Prose on several lines, with Input.TextArea."),
        ("CodeBlock", "Code that is only shown."),
    ],
    keyboard: &[
        key(&["Tab"], "Inserts spaces, or indents the selected lines."),
        key(&["Shift+Tab"], "Outdents the current or selected lines."),
        key(&["Enter"], "Starts a line with the indentation of the current one."),
        key(&["Esc"], "Then Tab or Shift+Tab leaves the field. Inside a Dialog it also closes it."),
    ],
    mouse: &[],
    name: "code_editor",
    playground: Some(playground::view),
    summary: "An editable field for code and config text, with line numbers and a Copy button.",
};
