use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Resizable, ResizableDirection, ResizablePanel};

pub fn example() -> impl IntoElement {
    let text = |text: &'static str| div().p(px(12.0)).child(text);
    let right = Resizable::new("nested-right")
        .bordered(false)
        .direction(ResizableDirection::Vertical)
        .panel(
            ResizablePanel::new()
                .default_size(65.0)
                .label("editor")
                .child(text("Editor")),
        )
        .panel(
            ResizablePanel::new()
                .label("terminal")
                .child(text("Terminal")),
        );

    div().w_full().h(px(260.0)).child(
        Resizable::new("nested")
            .panel(
                ResizablePanel::new()
                    .default_size(25.0)
                    .label("files")
                    .child(text("Files")),
            )
            .panel(ResizablePanel::new().default_size(75.0).child(right)),
    )
}
