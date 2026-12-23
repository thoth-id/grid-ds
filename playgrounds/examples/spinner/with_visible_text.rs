use gpui::{IntoElement, Role, div, prelude::*};
use grid_gpui::{Size, Spinner, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .items_center()
        .gap(tokens::SPACE_2)
        .child(Spinner::new("invoices").size(Size::Sm).decorative())
        .child(
            div()
                .id("status")
                .role(Role::Status)
                .aria_label("Loading invoices")
                .child("Loading invoices"),
        )
}
