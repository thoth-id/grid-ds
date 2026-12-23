use gpui::IntoElement;
use grid_gpui::{Align, ButtonVariant, IconButton, IconName, Menu, MenuItem};

pub fn example() -> impl IntoElement {
    Menu::new("more")
        .align(Align::End)
        .trigger(
            IconButton::new("more-button", "More actions", IconName::MoreVert)
                .variant(ButtonVariant::Ghost),
        )
        .label("More actions")
        .items([
            MenuItem::new("Rename").icon(IconName::Edit),
            MenuItem::new("Download").icon(IconName::Download),
        ])
}
