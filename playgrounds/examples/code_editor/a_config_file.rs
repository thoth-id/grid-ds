use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{CodeEditor, CodeEditorState};

const CONFIG: &str = "[server]\nhost = \"0.0.0.0\"\nport = 8080\nworkers = 4\n";

struct AConfigFile {
    config: Entity<CodeEditorState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    let config = CodeEditor::state(CONFIG, window, cx);

    cx.new(|_| AConfigFile { config }).into()
}

impl Render for AConfigFile {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        div().w_full().max_w(px(560.0)).child(
            CodeEditor::new("settings", &self.config)
                .label("Service settings")
                .hint("Tab indents. Press Esc, then Tab, to leave the field.")
                .title("server.toml")
                .max_rows(10),
        )
    }
}
