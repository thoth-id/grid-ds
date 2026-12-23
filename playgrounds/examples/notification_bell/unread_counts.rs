use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::NotificationBell;

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .gap(px(24.0))
        .child(NotificationBell::new("none").count(0))
        .child(NotificationBell::new("one").count(1))
        .child(NotificationBell::new("seven").count(7))
        .child(NotificationBell::new("many").count(128))
}
