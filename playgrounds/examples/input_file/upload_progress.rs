use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{FileProgress, InputFile, PickedFile};

struct UploadProgress {
    files: Vec<PickedFile>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| UploadProgress {
        files: vec![
            PickedFile::new("contract.pdf", 48_000),
            PickedFile::new("photos.zip", 860_000),
            PickedFile::new("notes.txt", 12_000),
        ],
    })
    .into()
}

impl Render for UploadProgress {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(360.0)).child(
            InputFile::new("uploads")
                .label("Uploads")
                .multiple(true)
                .value(self.files.clone())
                .progress("contract.pdf", FileProgress::done())
                .progress("photos.zip", FileProgress::uploading(40.0))
                .progress("notes.txt", FileProgress::failed().message("No connection"))
                .on_value_change(cx.listener(|view, files: &Vec<PickedFile>, _, cx| {
                    view.files = files.clone();
                    cx.notify();
                })),
        )
    }
}
