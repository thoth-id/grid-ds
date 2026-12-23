use gpui::{Axis, IntoElement, div, prelude::*, px};
use grid_gpui::{Stepper, StepperStep};

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(280.0)).child(
        Stepper::new("order")
            .label("Order")
            .orientation(Axis::Vertical)
            .current(2)
            .steps([
                StepperStep::new("Order placed").description("Sent on 2 December"),
                StepperStep::new("Payment").description("Pix received"),
                StepperStep::new("Shipping").description("Leaves the warehouse today"),
                StepperStep::new("Delivered"),
            ]),
    )
}
