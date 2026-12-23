use gpui::{IntoElement, prelude::*};
use grid_gpui::{Button, Group, IconName, Orientation};

pub fn example() -> impl IntoElement {
    Group::new("move")
        .label("Move")
        .orientation(Orientation::Vertical)
        .child(Button::new("up", "Move up").icon(IconName::ArrowUpward))
        .child(Button::new("down", "Move down").icon(IconName::ArrowDownward))
}
