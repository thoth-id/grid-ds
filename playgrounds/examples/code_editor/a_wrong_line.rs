use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{CodeEditor, CodeEditorState};

const CONFIG: &str = "[server]\nhost = \"0.0.0.0\"\nport = 80 80\nworkers = 4\n";

struct AWrongLine {
    config: Entity<CodeEditorState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let config = CodeEditor::state(CONFIG, window, cx);

    cx.new(|_| AWrongLine { config }).into()
}

impl Render for AWrongLine {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().w_full().max_w(px(560.0)).child(
            CodeEditor::new("broken", &self.config)
                .label("Broken settings")
                .title("broken.toml")
                .error_line(3)
                .error("Invalid number \"80 80\".")
                .copy(false),
        )
    }
}
