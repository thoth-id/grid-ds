use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{
    Button, ButtonVariant, IconName, PageHeader, PageHeaderDescription, PageHeaderTitle, tokens,
};

pub fn example() -> impl IntoElement {
    let actions = div()
        .flex()
        .gap(tokens::SPACE_2)
        .child(Button::new("export", "Export").icon(IconName::Download))
        .child(
            Button::new("add", "Add customer")
                .variant(ButtonVariant::Primary)
                .icon(IconName::Add),
        );

    div().w_full().child(
        PageHeader::new()
            .child(PageHeaderTitle::new("Customers"))
            .child(PageHeaderDescription::new(
                "1,248 customers across 3 workspaces.",
            ))
            .actions(actions),
    )
}
