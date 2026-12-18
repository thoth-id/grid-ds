use super::still;
use gpui::{AnyView, App, Window, div, prelude::*};
use grid_gpui::{Breadcrumb, BreadcrumbItem};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            div().child(
                Breadcrumb::new("path")
                    .item(BreadcrumbItem::new("Projects").on_click(|_, _, _| {}))
                    .item(BreadcrumbItem::new("Q4 report").on_click(|_, _, _| {}))
                    .item(BreadcrumbItem::new("Settings")),
            )
        },
        cx,
    )
}
