use super::{column, matrix, still};
use gpui::{AnyElement, AnyView, App, Window, prelude::*, px};
use grid_gpui::{Alert, AlertContent, AlertTitle, Button, Size, Tone};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Tones", view: tones },
    super::Tab { label: "Layouts", view: layouts },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            column()
                .max_w(px(560.0))
                .gap(px(16.0))
                .child(
                    Alert::new()
                        .child(AlertTitle::new("New billing address"))
                        .child(AlertContent::new("Invoices from January use the new address.")),
                )
                .child(
                    Alert::new()
                        .tone(Tone::Info)
                        .child(AlertTitle::new("New report available"))
                        .child(AlertContent::new(
                            "Monthly revenue by channel is now in Reports.",
                        )),
                )
                .child(
                    Alert::new()
                        .tone(Tone::Success)
                        .child(AlertTitle::new("Payment received"))
                        .child(AlertContent::new("R$ 1.240,00 for invoice 0042.")),
                )
                .child(
                    Alert::new()
                        .tone(Tone::Warning)
                        .child(AlertTitle::new("Card expires soon"))
                        .child(AlertContent::new(
                            "Update it before 31 Dec to avoid a failed charge.",
                        ))
                        .actions(Button::new("update", "Update").size(Size::Sm)),
                )
                .child(
                    Alert::new()
                        .tone(Tone::Danger)
                        .child(AlertTitle::new("Sync failed"))
                        .child(AlertContent::new("Check the API key and try again.")),
                )
        },
        cx,
    )
}

const TONES: [Tone; 5] = [Tone::Neutral, Tone::Info, Tone::Success, Tone::Warning, Tone::Danger];

fn specimen(
    tone: Tone,
    title: Option<&'static str>,
    content: Option<&'static str>,
    actions: bool,
) -> AnyElement {
    let mut alert = Alert::new().tone(tone);

    if let Some(title) = title {
        alert = alert.child(AlertTitle::new(title));
    }

    if let Some(content) = content {
        alert = alert.child(AlertContent::new(content));
    }

    if actions {
        alert = alert.actions(Button::new("review", "Review").size(Size::Sm));
    }

    column().w(px(480.0)).child(alert).into_any_element()
}

fn tones(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(
                &["title and content"],
                &["neutral", "info", "success", "warning", "danger"],
                cx,
                |row, _| {
                    specimen(
                        TONES[row],
                        Some("Sync finished"),
                        Some("The invoices were updated a minute ago."),
                        false,
                    )
                },
            )
        },
        cx,
    )
}

fn layouts(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(
                &["neutral"],
                &["title only", "content only", "title and content", "with actions"],
                cx,
                |row, _| {
                    let title = Some("New billing address");
                    let content = Some("Invoices from January use the new address.");

                    match row {
                        0 => specimen(Tone::Neutral, title, None, false),
                        1 => specimen(Tone::Neutral, None, content, false),
                        2 => specimen(Tone::Neutral, title, content, false),
                        _ => specimen(Tone::Neutral, title, content, true),
                    }
                },
            )
        },
        cx,
    )
}
