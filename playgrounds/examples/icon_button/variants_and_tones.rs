use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{ActionTone, ButtonVariant, IconButton, IconName, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .items_center()
        .gap(tokens::SPACE_3)
        .child(IconButton::new("add", "Add", IconName::Add).variant(ButtonVariant::Primary))
        .child(IconButton::new("edit", "Edit", IconName::Edit))
        .child(
            IconButton::new("more", "More actions", IconName::MoreVert)
                .variant(ButtonVariant::Ghost),
        )
        .child(IconButton::new("delete", "Delete", IconName::Delete).tone(ActionTone::Danger))
}
