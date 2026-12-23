use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{Button, ButtonVariant, IconName, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .gap(tokens::SPACE_3)
        .child(
            Button::new("new-project", "New project")
                .icon(IconName::Add)
                .variant(ButtonVariant::Primary),
        )
        .child(Button::new("export", "Export CSV").icon(IconName::Download))
}
