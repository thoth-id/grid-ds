use super::{column, matrix, row, size, still, tone, variant};
use gpui::{AnyView, App, Task, Window, prelude::*};
use grid_gpui::{ButtonVariant, DownloadButton, DownloadOutcome};
use std::time::Duration;

fn after(millis: u64, outcome: DownloadOutcome, cx: &mut App) -> Task<DownloadOutcome> {
    cx.spawn(async move |cx| {
        cx.background_executor()
            .timer(Duration::from_millis(millis))
            .await;
        outcome
    })
}

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Variants", view: variants },
    super::Tab { label: "Sizes", view: sizes },
    super::Tab { label: "States", view: states },
];

fn variants(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["primary", "secondary", "ghost"], &["neutral", "danger"], cx, |row, col| {
                DownloadButton::new(("variant", row * 3 + col))
                    .label("Download")
                    .variant(variant(col))
                    .tone(tone(row))
                    .into_any_element()
            })
        },
        cx,
    )
}

fn sizes(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["sm", "md", "lg"], &["label", "size label"], cx, |row, col| {
                let button = DownloadButton::new(("size", row * 3 + col))
                    .label("Download")
                    .size(size(col));

                if row == 1 { button.size_label("CSV, 48 KB") } else { button }.into_any_element()
            })
        },
        cx,
    )
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["idle", "working", "failed", "disabled"], &["secondary", "primary"], cx, |row, col| {
                let button = DownloadButton::new(("state", row * 4 + col))
                    .label("Download")
                    .variant(variant(1 - row));

                match col {
                    1 => button
                        .progress(42.0)
                        .auto_start(true)
                        .on_download(|_, cx| after(3_600_000, DownloadOutcome::Saved, cx)),
                    2 => button
                        .auto_start(true)
                        .on_download(|_, _| Task::ready(DownloadOutcome::Failed)),
                    3 => button.disabled(true),
                    _ => button,
                }
                .into_any_element()
            })
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            let text = DownloadButton::new("text")
                .filename("hello.txt")
                .size_label("TXT, 1 KB")
                .on_download(|_, cx| after(200, DownloadOutcome::Bytes(b"hello".to_vec()), cx));
            let invoices = DownloadButton::new("invoices")
                .label("Export invoices")
                .variant(ButtonVariant::Primary)
                .size_label("CSV, 48 KB")
                .on_download(|_, cx| after(800, DownloadOutcome::Saved, cx));
            let report = DownloadButton::new("report")
                .label("Annual report")
                .on_download(|_, cx| after(600, DownloadOutcome::Failed, cx));
            let backup = DownloadButton::new("backup")
                .label("Backup")
                .progress(42.0)
                .on_download(|_, cx| after(3_600_000, DownloadOutcome::Saved, cx));
            let receipt = DownloadButton::new("receipt")
                .label("Receipt")
                .disabled(true)
                .size_label("PDF, 1.2 MB");

            let failed = DownloadButton::new("failed")
                .label("Annual report")
                .auto_start(true)
                .on_download(|_, _| Task::ready(DownloadOutcome::Failed));
            let running = DownloadButton::new("running")
                .label("Backup")
                .progress(42.0)
                .auto_start(true)
                .on_download(|_, cx| after(3_600_000, DownloadOutcome::Saved, cx));

            column()
                .child(row().child(text).child(invoices).child(report))
                .child(row().child(backup).child(receipt))
                .child(row().child(failed).child(running))
        },
        cx,
    )
}
