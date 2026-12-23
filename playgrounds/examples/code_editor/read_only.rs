use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{CodeEditor, CodeEditorState};

struct ReadOnly {
    ports: Entity<CodeEditorState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let ports = CodeEditor::state("port = 8080\nworkers = 4\n", window, cx);

    cx.new(|_| ReadOnly { ports }).into()
}

impl Render for ReadOnly {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().w_full().max_w(px(560.0)).child(
            CodeEditor::new("ports", &self.ports)
                .label("Ports")
                .hint("Set by your plan.")
                .title("ports.toml")
                .locked(true)
                .line_numbers(false)
                .min_rows(2),
        )
    }
}
