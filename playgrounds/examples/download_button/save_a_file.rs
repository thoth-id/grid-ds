use gpui::{App, IntoElement, Task, Window};
use grid_gpui::{ButtonVariant, DownloadButton, DownloadOutcome};

fn get_invoices(_window: &mut Window, _cx: &mut App) -> Task<DownloadOutcome> {
    let rows = "id,total\n1,\"R$ 120,00\"\n";

    Task::ready(DownloadOutcome::Bytes(rows.into()))
}

pub fn example() -> impl IntoElement {
    DownloadButton::new("invoices")
        .label("Export invoices")
        .filename("invoices.csv")
        .size_label("CSV, 1 KB")
        .variant(ButtonVariant::Primary)
        .on_download(get_invoices)
}
