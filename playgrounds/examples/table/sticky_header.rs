use gpui::{IntoElement, px};
use grid_gpui::{Table, TableColumn};

const CLIENTS: [&str; 8] = [
    "Acme Inc",
    "North Studio",
    "Green House",
    "Pixel & Co",
    "Aurora Cafe",
    "Sun Books",
    "Blue Workshop",
    "Lima Market",
];

pub fn example() -> impl IntoElement {
    Table::new("sticky")
        .caption("Clients")
        .rows(CLIENTS.to_vec())
        .sticky_header(true)
        .max_height(px(160.0))
        .columns([TableColumn::new("client", "Client").cell(|client: &&str, _, _| *client)])
}
