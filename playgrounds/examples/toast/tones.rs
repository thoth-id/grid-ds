use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{Button, Toast, Tone, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .gap(tokens::SPACE_3)
        .child(Button::new("sync", "Sync").on_click(|_, _, cx| {
            Toast::show(cx, Toast::new("Sync started").tone(Tone::Info));
        }))
        .child(Button::new("save", "Save").on_click(|_, _, cx| {
            Toast::show(cx, Toast::new("Changes saved").tone(Tone::Success));
        }))
        .child(Button::new("add", "Add file").on_click(|_, _, cx| {
            let toast = Toast::new("Storage almost full")
                .description("You have 200 MB left.")
                .tone(Tone::Warning);

            Toast::show(cx, toast);
        }))
        .child(Button::new("upload", "Upload").on_click(|_, _, cx| {
            let toast = Toast::new("Upload failed")
                .description("report.pdf is larger than 10 MB.")
                .tone(Tone::Danger);

            Toast::show(cx, toast);
        }))
}
