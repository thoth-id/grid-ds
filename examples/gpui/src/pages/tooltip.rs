use super::{row, still};
use gpui::{AnyView, App, Div, Window, prelude::*, px};
use grid_gpui::{Button, IconButton, IconName, Tooltip, TooltipSide};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
}

fn render(_window: &mut Window, _cx: &mut App) -> Div {
    row().pt(px(32.0)).pl(px(32.0)).child(
        Tooltip::new(
            "add",
            IconButton::new("add-member", "Add a member", IconName::Add),
            "Add a member",
        )
        .default_open(true),
    )
    .child(Tooltip::new("copy", Button::new("copy-link", "Hover me"), "Copy link"))
    .child(
        Tooltip::new("below", Button::new("below-trigger", "Below"), "Shown under it")
            .side(TooltipSide::Bottom),
    )
}
