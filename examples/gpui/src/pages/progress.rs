use super::{column, still};
use gpui::{AnyView, App, Window, prelude::*, px};
use grid_gpui::{Progress, Tone};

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
