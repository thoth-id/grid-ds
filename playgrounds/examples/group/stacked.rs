use gpui::{IntoElement, prelude::*};
use grid_gpui::{Button, Group, GroupLayout, IconName};

pub fn example() -> impl IntoElement {
    Group::new("move")
        .label("Move")
        .layout(GroupLayout::Vertical)
        .child(Button::new("up", "Move up").icon(IconName::ArrowUpward))
        .child(Button::new("down", "Move down").icon(IconName::ArrowDownward))
}
