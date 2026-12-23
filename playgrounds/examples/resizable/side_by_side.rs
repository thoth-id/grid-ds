use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Resizable, ResizablePanel};

pub fn example() -> impl IntoElement {
    let text = |text: &'static str| div().p(px(12.0)).child(text);

    div().w_full().h(px(200.0)).child(
        Resizable::new("side-by-side")
            .panel(
                ResizablePanel::new()
                    .default_size(30.0)
                    .min_size(20.0)
                    .max_size(50.0)
                    .label("files")
                    .child(text("Files")),
            )
            .panel(ResizablePanel::new().label("editor").child(text("Editor"))),
    )
}
