use super::{column, still};
use gpui::{AnyView, App, Window, prelude::*, px};
use grid_gpui::{Alert, AlertContent, AlertTitle, Button, Size, Tone};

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
