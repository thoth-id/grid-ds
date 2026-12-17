use super::{row, still};
use gpui::{AnyView, App, Window, prelude::*};
use grid_gpui::{ButtonVariant, IconButton, IconName, Size};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            row()
                .child(
                    IconButton::new("add", "Add", IconName::Add).variant(ButtonVariant::Primary),
                )
                .child(IconButton::new("search", "Search", IconName::Search))
                .child(
                    IconButton::new("more", "More", IconName::MoreHoriz)
                        .variant(ButtonVariant::Ghost),
                )
                .child(IconButton::new("close", "Close", IconName::Close).size(Size::Sm))
        },
        cx,
    )
}
