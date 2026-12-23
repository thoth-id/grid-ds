use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{InputMultiSelect, InputOption, tokens};

fn roles() -> [InputOption; 4] {
    [
        InputOption::new("admin", "Admin"),
        InputOption::new("editor", "Editor"),
        InputOption::new("viewer", "Viewer"),
        InputOption::new("owner", "Owner"),
    ]
}

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_4)
        .w(px(320.0))
        .child(
            InputMultiSelect::new("required", roles())
                .label("Roles")
                .error("Pick a role."),
        )
        .child(
            InputMultiSelect::new("locked", roles())
                .label("Locked roles")
                .value(["admin", "editor"])
                .locked(true),
        )
        .child(
            InputMultiSelect::new("disabled", roles())
                .label("Disabled roles")
                .value(["editor"])
                .disabled(true),
        )
}
