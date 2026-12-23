use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{LogEntry, LogView, Tone};

pub fn example() -> impl IntoElement {
    let entries = vec![
        LogEntry::new("1", "/api/clients 200 in 34ms").level("GET"),
        LogEntry::new("2", "/api/invoices 201 in 88ms")
            .level("POST")
            .tone(Tone::Success),
        LogEntry::new("3", "/api/clients/42 409: the record changed since you read it")
            .level("PUT")
            .tone(Tone::Warning),
        LogEntry::new("4", "/api/sessions/7 500")
            .level("DEL")
            .tone(Tone::Danger),
    ];

    div().w_full().child(
        LogView::new("api")
            .entries(entries)
            .follow(false)
            .height(px(200.0))
            .label("API log"),
    )
}
