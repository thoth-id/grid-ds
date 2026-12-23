use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{InputFile, PickedFile};

struct SeveralFilesWithLimits {
    files: Vec<PickedFile>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| SeveralFilesWithLimits {
        files: vec![
            PickedFile::new("brief.pdf", 48_000),
            PickedFile::new("floor-plan.png", 1_200_000),
        ],
    })
    .into()
}

impl Render for SeveralFilesWithLimits {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div().w(px(360.0)).child(
            InputFile::new("documents")
                .label("Documents")
                .hint("PDF or images, 3 files, 2 MB each.")
                .multiple(true)
                .accept([".pdf", "image/*"])
                .max_files(3)
                .max_size(2 * 1024 * 1024)
                .value(self.files.clone())
                .on_value_change(cx.listener(|view, files: &Vec<PickedFile>, _, cx| {
                    view.files = files.clone();
                    cx.notify();
                })),
        )
    }
}
