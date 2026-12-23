use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{LogEntry, LogView, Tone};

pub fn example() -> impl IntoElement {
    let entries = vec![
        LogEntry::new("1", "Deploy started")
            .time("09:12:01")
            .tone(Tone::Info),
        LogEntry::new("2", "Installed 214 packages in 8.2s").time("09:12:14"),
        LogEntry::new("3", "Peer dependency react@18 is older than expected")
            .time("09:12:15")
            .tone(Tone::Warning),
        LogEntry::new("4", "Build finished")
            .time("09:13:02")
            .tone(Tone::Success),
        LogEntry::new("5", "Health check failed: GET /health returned 503")
            .time("09:13:20")
            .tone(Tone::Danger),
    ];

    div().w_full().child(
        LogView::new("deploy")
            .entries(entries)
            .height(px(260.0))
            .label("Deploy log")
            .show_filter(true),
    )
}
