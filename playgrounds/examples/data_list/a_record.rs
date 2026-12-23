use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::DataList;

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(420.0)).child(
        DataList::new()
            .item("Client", "Acme Inc")
            .item("Contact", "Marina Souza")
            .item("City", "Campinas, SP"),
    )
}
