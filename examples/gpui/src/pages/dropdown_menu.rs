use super::{row, still};
use gpui::{AnyView, App, Div, Window, prelude::*};
use grid_gpui::{ActionTone, ButtonVariant, DropdownMenu, IconName, MenuItem};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
}

fn render(_window: &mut Window, _cx: &mut App) -> Div {
    row()
        .items_start()
        .child(
            DropdownMenu::new("actions")
                .label("Actions")
                .default_open(true)
                .items([
                    MenuItem::new("Edit").shortcut("E"),
                    MenuItem::new("Duplicate").shortcut("D"),
                    MenuItem::separator(),
                    MenuItem::label("Share"),
                    MenuItem::new("Copy link"),
                    MenuItem::new("Export CSV").disabled(true),
                    MenuItem::separator(),
                    MenuItem::new("Delete").tone(ActionTone::Danger),
                ]),
        )
        .child(
            DropdownMenu::new("more")
                .icon(IconName::MoreVert)
                .aria_label("More actions")
                .variant(ButtonVariant::Ghost)
                .items([
                    MenuItem::new("Rename").icon(IconName::Edit),
                    MenuItem::new("Download").icon(IconName::Download),
                ]),
        )
}
