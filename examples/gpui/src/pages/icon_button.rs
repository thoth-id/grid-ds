use super::{matrix, row, size, still, tone, variant};
use gpui::{AnyView, App, IntoElement, Window, prelude::*};
use grid_gpui::{ButtonVariant, IconButton, IconName, Size};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Variants", view: variants },
    super::Tab { label: "Sizes", view: sizes },
    super::Tab { label: "States", view: states },
];

fn variants(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["primary", "secondary", "ghost"], &["neutral", "danger"], cx, |row, col| {
                IconButton::new(("variant", row * 3 + col), "Add", IconName::Add)
                    .variant(variant(col))
                    .tone(tone(row))
                    .into_any_element()
            })
        },
        cx,
    )
}

fn sizes(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["sm", "md", "lg"], &["primary", "secondary", "ghost"], cx, |row, col| {
                IconButton::new(("size", row * 3 + col), "Add", IconName::Add)
                    .variant(variant(row))
                    .size(size(col))
                    .into_any_element()
            })
        },
        cx,
    )
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["default", "disabled"], &["primary", "secondary", "ghost"], cx, |row, col| {
                IconButton::new(("state", row * 2 + col), "Add", IconName::Add)
                    .variant(variant(row))
                    .disabled(col == 1)
                    .into_any_element()
            })
        },
        cx,
    )
}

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
