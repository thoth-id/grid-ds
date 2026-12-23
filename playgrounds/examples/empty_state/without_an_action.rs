use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{EmptyState, EmptyStateDescription, EmptyStateTitle, IconName};

pub fn example() -> impl IntoElement {
    div().w_full().child(
        EmptyState::new()
            .icon(IconName::Notifications)
            .child(EmptyStateTitle::new("You are all caught up"))
            .child(EmptyStateDescription::new("New notifications appear here.")),
    )
}
