use crate::playground;
use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{CodeEditor, CodeEditorState};

const CONFIG: &str = "[server]\nhost = \"0.0.0.0\"\nport = 8080\nworkers = 4\n";
const ERROR: &str = "The port is taken.";

#[derive(Clone, Copy, PartialEq)]
struct Values {
    copy: bool,
    disabled: bool,
    error_line: bool,
    line_numbers: bool,
    locked: bool,
}

const INITIAL: Values = Values {
    copy: true,
    disabled: false,
    error_line: false,
    line_numbers: true,
    locked: false,
};

struct Playground {
    config: Entity<CodeEditorState>,
    values: Values,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    let config = CodeEditor::state(CONFIG, window, cx);

    cx.new(|_| Playground {
        config,
        values: INITIAL,
    })
    .into()
}

/// Returns the code of an editor with these values, without the ones that are the default.
fn code(values: &Values) -> String {
    let mut calls = String::from("\n    .label(\"Service settings\")\n    .title(\"server.toml\")");

    if values.error_line {
        calls.push_str(&format!("\n    .error_line(3)\n    .error({ERROR:?})"));
    }

    if !values.line_numbers {
        calls.push_str("\n    .line_numbers(false)");
    }

    if !values.copy {
        calls.push_str("\n    .copy(false)");
    }

    if values.locked {
        calls.push_str("\n    .locked(true)");
    }

    if values.disabled {
        calls.push_str("\n    .disabled(true)");
    }

    format!(
        "{}\n\n// In the view that owns the editor:\n\
         let config = CodeEditor::state(\n    {CONFIG:?},\n    window,\n    cx,\n);\n\n\
         CodeEditor::new(\"settings\", &config){calls}",
        playground::use_grid(&["CodeEditor"])
    )
}

impl Render for Playground {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let values = self.values;
        let editor = CodeEditor::new("playground-editor", &self.config)
            .label("Service settings")
            .title("server.toml")
            .line_numbers(values.line_numbers)
            .copy(values.copy)
            .locked(values.locked)
            .disabled(values.disabled)
            .when(values.error_line, |editor| {
                editor.error_line(3).error(ERROR)
            });
        let props = vec![
            playground::switch(
                "line_numbers",
                values.line_numbers,
                false,
                |view: &mut Self, value| view.values.line_numbers = value,
                cx,
            ),
            playground::switch(
                "copy",
                values.copy,
                false,
                |view: &mut Self, value| view.values.copy = value,
                cx,
            ),
            playground::switch(
                "error_line",
                values.error_line,
                false,
                |view: &mut Self, value| view.values.error_line = value,
                cx,
            ),
            playground::switch(
                "locked",
                values.locked,
                false,
                |view: &mut Self, value| view.values.locked = value,
                cx,
            ),
            playground::switch(
                "disabled",
                values.disabled,
                false,
                |view: &mut Self, value| view.values.disabled = value,
                cx,
            ),
        ];

        playground::frame(
            "code-editor-playground",
            div().w_full().max_w(px(480.0)).child(editor),
            props,
            Vec::new(),
            values != INITIAL,
            |view: &mut Self, window, cx| {
                view.values = INITIAL;
                view
                    .config
                    .update(cx, |config, cx| config.set_value(CONFIG, window, cx));
            },
            code(&values),
            cx,
        )
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn defaults_are_left_out_of_the_code() {
        let code = code(&INITIAL);

        assert!(code.starts_with("use grid_gpui::CodeEditor;"));
        assert!(!code.contains(".error_line("));
        assert!(!code.contains(".line_numbers("));
        assert!(!code.contains(".copy("));
        assert!(!code.contains(".locked("));
        assert!(!code.contains(".disabled("));
    }

    #[test]
    fn a_wrong_line_comes_with_its_message() {
        let code = code(&Values {
            error_line: true,
            ..INITIAL
        });

        assert!(code.contains(".error_line(3)\n    .error(\"The port is taken.\")"));
    }
}
