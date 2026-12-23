use super::{matrix, row};
use gpui::{AnyView, App, Div, Window, prelude::*};
use grid_gpui::NotificationBell;

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Counts", view: counts },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(render, cx)
}

fn render(_window: &mut Window, _cx: &mut App) -> Div {
    row().gap(gpui::px(24.0)).children([
        NotificationBell::new("none").count(0),
        NotificationBell::new("one").count(1),
        NotificationBell::new("seven").count(7),
        NotificationBell::new("many").count(128),
    ])
}

fn counts(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(
        |_, cx| {
            matrix(&["0", "1", "7", "99", "128"], &["default", "disabled"], cx, |state, column| {
                NotificationBell::new(("bell", state * 5 + column))
                    .count([0, 1, 7, 99, 128][column])
                    .disabled(state == 1)
                    .into_any_element()
            })
        },
        cx,
    )
}
