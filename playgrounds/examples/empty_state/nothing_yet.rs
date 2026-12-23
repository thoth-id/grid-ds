use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{
    Button, ButtonVariant, EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateTitle,
    IconName,
};

pub fn example() -> impl IntoElement {
    div().w_full().child(
        EmptyState::new()
            .icon(IconName::Folder)
            .child(EmptyStateTitle::new("No projects yet"))
            .child(EmptyStateDescription::new("Projects you create appear here."))
            .child(
                EmptyStateActions::new().child(
                    Button::new("new-project", "New project")
                        .variant(ButtonVariant::Primary)
                        .icon(IconName::Add),
                ),
            ),
    )
}
