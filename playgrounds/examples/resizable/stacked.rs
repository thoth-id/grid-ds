use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Resizable, ResizableDirection, ResizablePanel};

pub fn example() -> impl IntoElement {
    let text = |text: &'static str| div().p(px(12.0)).child(text);

    div().w_full().h(px(240.0)).child(
        Resizable::new("stacked")
            .direction(ResizableDirection::Vertical)
            .panel(
                ResizablePanel::new()
                    .default_size(65.0)
                    .min_size(20.0)
                    .label("editor")
                    .child(text("Editor")),
            )
            .panel(
                ResizablePanel::new()
                    .default_size(35.0)
                    .min_size(15.0)
                    .label("terminal")
                    .child(text("Terminal")),
            ),
    )
}
