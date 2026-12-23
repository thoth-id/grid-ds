use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{Size, Spinner, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .items_center()
        .gap(tokens::SPACE_4)
        .child(Spinner::new("small").size(Size::Sm))
        .child(Spinner::new("medium"))
        .child(Spinner::new("large").size(Size::Lg))
}
