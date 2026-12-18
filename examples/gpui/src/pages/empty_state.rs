use super::still;
use gpui::{AnyView, App, Window, div, prelude::*};
use grid_gpui::{
    Button, ButtonVariant, EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateTitle,
    IconName,
};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            div().child(
                EmptyState::new()
                    .icon(IconName::Folder)
                    .child(EmptyStateTitle::new("No projects yet"))
                    .child(EmptyStateDescription::new(
                        "Group your invoices and files in one place.",
                    ))
                    .child(
                        EmptyStateActions::new().child(
                            Button::new("new", "New project")
                                .variant(ButtonVariant::Primary)
                                .icon(IconName::Add),
                        ),
                    ),
            )
        },
        cx,
    )
}
