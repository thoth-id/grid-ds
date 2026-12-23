use gpui::{IntoElement, prelude::*};
use grid_gpui::{Table, TableColumn, TableEmpty};

pub fn example() -> impl IntoElement {
    Table::new("empty")
        .caption("Invoices")
        .rows(Vec::<&str>::new())
        .columns([TableColumn::new("client", "Client").cell(|client: &&str, _, _| *client)])
        .child(TableEmpty::new().child("No invoice matches the filters"))
}
