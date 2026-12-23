use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{CodeEditor, CodeEditorState, CodeTone};
use std::ops::Range;

const CONFIG: &str = "# Connections\n[database]\npool = 10\n# Seconds\ntimeout = 30\n";

struct HighlightedComments {
    config: Entity<CodeEditorState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let config = CodeEditor::state(CONFIG, window, cx);

    cx.new(|_| HighlightedComments { config }).into()
}

/// Returns the byte range of each comment line.
fn highlight(code: &str) -> Vec<(Range<usize>, CodeTone)> {
    let mut found = Vec::new();
    let mut start = 0;

    for line in code.split_inclusive('\n') {
        if line.starts_with('#') {
            let length = line.trim_end_matches('\n').len();

            found.push((start..start + length, CodeTone::Muted));
        }

        start += line.len();
    }

    found
}

impl Render for HighlightedComments {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().w_full().max_w(px(560.0)).child(
            CodeEditor::new("database", &self.config)
                .label("Database")
                .title("database.toml")
                .highlight(highlight),
        )
    }
}
