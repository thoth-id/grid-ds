use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{
    Button, EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateTitle, IconName,
};

pub fn example() -> impl IntoElement {
    div().w_full().child(
        EmptyState::new()
            .icon(IconName::Search)
            .child(EmptyStateTitle::new("No invoice matches"))
            .child(EmptyStateDescription::new(
                "Try another client or clear the filters.",
            ))
            .child(
                EmptyStateActions::new().child(Button::new("clear-filters", "Clear filters")),
            ),
    )
}
