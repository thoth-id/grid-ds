use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{InputFile, PickedFile};

struct DropZone {
    files: Vec<PickedFile>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| DropZone { files: Vec::new() }).into()
}

impl Render for DropZone {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(360.0)).child(
            InputFile::new("attachment")
                .label("Attachment")
                .hint("Any file, up to 5 MB.")
                .max_size(5 * 1024 * 1024)
                .value(self.files.clone())
                .on_value_change(cx.listener(|view, files: &Vec<PickedFile>, _, cx| {
                    view.files = files.clone();
                    cx.notify();
                })),
        )
    }
}
