use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Badge, DataList, Tone};

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(420.0)).child(
        DataList::new()
            .item("Status", Badge::new("Paid").dot(true).tone(Tone::Success))
            .item("Issued", "01 Dec 2026")
            .item("Total", "R$ 1,240.00"),
    )
}
