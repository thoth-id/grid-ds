use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Badge, List, ListRow, ListTrailing, Tone};

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(480.0)).child(
        List::new("invoices").label("Invoices").children([
            ListRow::new("0042", "Invoice 0042")
                .description("Acme Inc")
                .child(ListTrailing::new().child(Badge::new("Paid").tone(Tone::Success))),
            ListRow::new("0043", "Invoice 0043")
                .description("North Studio")
                .child(ListTrailing::new().child(Badge::new("Overdue").tone(Tone::Danger))),
        ]),
    )
}
