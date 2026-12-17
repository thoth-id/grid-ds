use super::row;
use gpui::{AnyView, App, Div, Window, prelude::*};
use grid_gpui::NotificationBell;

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
