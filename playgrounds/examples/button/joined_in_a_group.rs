use gpui::{IntoElement, prelude::*};
use grid_gpui::{Button, Group};

pub fn example() -> impl IntoElement {
    Group::new("period")
        .label("Period")
        .child(Button::new("day", "Day"))
        .child(Button::new("week", "Week"))
        .child(Button::new("month", "Month"))
}
