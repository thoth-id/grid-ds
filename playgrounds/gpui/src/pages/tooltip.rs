use super::{matrix, row, still};
use gpui::{AnyView, App, Div, Window, prelude::*, px};
use grid_gpui::{Button, IconButton, IconName, Tooltip, TooltipSide};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Sides", view: sides },
];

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

fn sides(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["top", "bottom"], &["button", "icon button"], cx, |kind, column| {
                let side = if column == 0 { TooltipSide::Top } else { TooltipSide::Bottom };
                let id = kind * 2 + column;

                if kind == 0 {
                    Tooltip::new(("side", id), Button::new(("side-trigger", id), "Hover me"), "Add a member")
                        .side(side)
                        .into_any_element()
                } else {
                    Tooltip::new(
                        ("side", id),
                        IconButton::new(("side-trigger", id), "Add a member", IconName::Add),
                        "Add a member",
                    )
                    .side(side)
                    .into_any_element()
                }
            })
        },
        cx,
    )
}
