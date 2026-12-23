use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Prose, Size};

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(560.0)).child(
        Prose::new("rollback")
            .size(Size::Lg)
            .h1("Rollback")
            .p("To undo the change, run this:")
            .pre("acme deploy --tag v1.8.2\nacme migrate down 1")
            .ol(["Check the logs.", "Tell the team."]),
    )
}
