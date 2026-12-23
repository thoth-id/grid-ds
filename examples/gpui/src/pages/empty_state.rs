use super::{matrix, still};
use gpui::{AnyView, App, Window, div, prelude::*, px};
use grid_gpui::{
    Button, ButtonVariant, EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateTitle,
    IconName,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Examples", view: examples },
];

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

fn examples(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(
                &["empty state"],
                &["full", "default icon", "no actions", "title only"],
                cx,
                |row, _| {
                    let mut state = EmptyState::new().child(EmptyStateTitle::new("No projects yet"));

                    if row == 0 || row == 2 {
                        state = state.icon(IconName::Folder);
                    }

                    if row != 3 {
                        state = state.child(EmptyStateDescription::new(
                            "Group your invoices and files in one place.",
                        ));
                    }

                    if row == 0 {
                        state = state.child(
                            EmptyStateActions::new().child(
                                Button::new("new", "New project")
                                    .variant(ButtonVariant::Primary)
                                    .icon(IconName::Add),
                            ),
                        );
                    }

                    div().w(px(420.0)).child(state).into_any_element()
                },
            )
        },
        cx,
    )
}
