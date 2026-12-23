use super::{column, matrix, still};
use gpui::{AnyView, App, Window, div, prelude::*, px};
use grid_gpui::{Progress, Tone};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Tones", view: tones },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            column()
                .max_w(px(420.0))
                .gap(px(16.0))
                .child(Progress::new("upload").value(64.0).label("Upload"))
                .child(
                    Progress::new("storage")
                        .value(92.0)
                        .tone(Tone::Warning)
                        .label("Storage"),
                )
                .child(Progress::new("loading").label("Loading"))
        },
        cx,
    )
}

fn tones(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(
                &["default", "success", "warning", "danger"],
                &["0", "35", "64", "100", "indeterminate"],
                cx,
                |row, column| {
                    let progress = Progress::new(("tone", row * 4 + column))
                        .tone([Tone::Neutral, Tone::Success, Tone::Warning, Tone::Danger][column])
                        .label("Progress");
                    let progress = match [0.0, 35.0, 64.0, 100.0].get(row) {
                        Some(value) => progress.value(*value),
                        None => progress,
                    };

                    div().w(px(160.0)).child(progress).into_any_element()
                },
            )
        },
        cx,
    )
}
