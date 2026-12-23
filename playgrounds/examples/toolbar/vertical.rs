use gpui::{Axis, IntoElement, prelude::*};
use grid_gpui::{IconButton, IconName, Toolbar};

pub fn example() -> impl IntoElement {
    Toolbar::new("view")
        .label("View")
        .orientation(Axis::Vertical)
        .child(IconButton::new("list", "List view", IconName::List))
        .child(IconButton::new("table", "Table view", IconName::Table))
        .child(IconButton::new("chart", "Chart view", IconName::BarChart))
}
