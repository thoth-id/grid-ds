use gpui::{IntoElement, div, prelude::*, px, relative};
use grid_gpui::Carousel;

pub fn example() -> impl IntoElement {
    let slide = |text: &'static str| div().p(px(24.0)).child(text);

    div().w_full().max_w(px(420.0)).child(
        Carousel::new("notes")
            .label("Release notes")
            .slide_width(relative(1.0))
            .child(slide("Invoices can be paid with Pix."))
            .child(slide("Reports export to CSV and PDF."))
            .child(slide("Teams can have more than one owner.")),
    )
}
