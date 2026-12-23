use gpui::{IntoElement, prelude::*};
use grid_gpui::{Button, Group, IconName};

pub fn example() -> impl IntoElement {
    Group::new("week")
        .label("Week")
        .child(Button::new("previous", "Previous").icon(IconName::ArrowBack))
        .child(Button::new("today", "Today"))
        .child(Button::new("next", "Next"))
}
