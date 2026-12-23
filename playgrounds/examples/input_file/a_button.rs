use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};
use grid_gpui::{InputFile, PickedFile};

struct AButton {
    files: Vec<PickedFile>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| AButton { files: Vec::new() }).into()
}

impl Render for AButton {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        InputFile::new("logo")
            .label("Logo")
            .hint("SVG or PNG.")
            .button(true)
            .accept([".svg", ".png"])
            .value(self.files.clone())
            .on_value_change(cx.listener(|view, files: &Vec<PickedFile>, _, cx| {
                view.files = files.clone();
                cx.notify();
            }))
    }
}
