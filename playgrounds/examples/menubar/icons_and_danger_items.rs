use gpui::IntoElement;
use grid_gpui::{ActionTone, IconName, MenuItem, Menubar, MenubarMenu};

pub fn example() -> impl IntoElement {
    Menubar::new("invoice")
        .label("Invoice")
        .menu(MenubarMenu::new("File").items([
            MenuItem::label("Invoice"),
            MenuItem::new("Download").icon(IconName::Download),
            MenuItem::new("Send by email")
                .icon(IconName::Mail)
                .disabled(true),
            MenuItem::separator(),
            MenuItem::new("Delete")
                .icon(IconName::Delete)
                .tone(ActionTone::Danger),
        ]))
        .menu(MenubarMenu::new("Edit").items([MenuItem::new("Rename").icon(IconName::Edit)]))
}
