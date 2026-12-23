use gpui::{IntoElement, prelude::*};
use grid_gpui::{BottomSheet, Button, Snap};

pub fn example() -> impl IntoElement {
    BottomSheet::new("order", "Order 1042")
        .snap_points([Snap::Percent(40.0), Snap::Percent(85.0)])
        .trigger(Button::new("order-button", "Order details"))
        .child("Drag the handle up to see more, or down to close.")
}
