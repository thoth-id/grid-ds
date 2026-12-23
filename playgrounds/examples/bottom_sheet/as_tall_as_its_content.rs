use gpui::{IntoElement, prelude::*};
use grid_gpui::{BottomSheet, Button, Snap};

pub fn example() -> impl IntoElement {
    BottomSheet::new("delivery", "Delivery")
        .snap_points([Snap::Auto])
        .trigger(Button::new("delivery-button", "Delivery"))
        .child("Rua das Flores, 120, Curitiba. Arrives on Friday.")
}
