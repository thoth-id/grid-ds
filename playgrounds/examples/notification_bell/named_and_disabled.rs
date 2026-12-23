use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::NotificationBell;

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .gap(px(24.0))
        .child(
            NotificationBell::new("billing")
                .count(2)
                .label("Billing alerts, 2 unread"),
        )
        .child(NotificationBell::new("off").disabled(true))
}
