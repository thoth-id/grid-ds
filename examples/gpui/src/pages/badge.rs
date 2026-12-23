use super::{matrix, row, still};
use gpui::{AnyView, App, Window, prelude::*};
use grid_gpui::{Badge, Tone};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Tones", view: tones },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            row()
                .child(Badge::new("Draft"))
                .child(Badge::new("New").tone(Tone::Info))
                .child(Badge::new("Paid").tone(Tone::Success).dot(true))
                .child(Badge::new("Due in 3 days").tone(Tone::Warning).dot(true))
                .child(Badge::new("Overdue").tone(Tone::Danger).dot(true))
        },
        cx,
    )
}

fn tones(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(
                &["plain", "dot"],
                &["neutral", "info", "success", "warning", "danger"],
                cx,
                |row, style| {
                    Badge::new("Badge")
                        .tone([Tone::Neutral, Tone::Info, Tone::Success, Tone::Warning, Tone::Danger][row])
                        .dot(style == 1)
                        .into_any_element()
                },
            )
        },
        cx,
    )
}
