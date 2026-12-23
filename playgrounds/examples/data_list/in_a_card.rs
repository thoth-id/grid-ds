use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Card, CardContent, CardHeader, CardTitle, DataList};

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(420.0)).child(
        Card::new()
            .child(CardHeader::new().child(CardTitle::new("Invoice 4821")))
            .child(
                CardContent::new().child(
                    DataList::new()
                        .item("Client", "Acme Inc")
                        .item("Total", "R$ 1,240.00"),
                ),
            ),
    )
}
