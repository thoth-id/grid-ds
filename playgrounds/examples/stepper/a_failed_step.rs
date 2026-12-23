use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Stepper, StepperStep};

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(640.0)).child(
        Stepper::new("import").label("Import").current(1).steps([
            StepperStep::new("Upload file").description("customers.csv, 1,204 rows"),
            StepperStep::new("Map columns")
                .description("2 columns not matched")
                .error(true),
            StepperStep::new("Import"),
        ]),
    )
}
