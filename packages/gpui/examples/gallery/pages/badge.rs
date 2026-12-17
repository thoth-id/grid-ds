use super::{row, still};
use gpui::{AnyView, App, Window, prelude::*};
use grid_gpui::{Badge, Tone};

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
