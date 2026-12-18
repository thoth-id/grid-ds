use super::{column, row, still};
use gpui::{AnyView, App, Window, div, prelude::*, px};
use grid_gpui::{Orientation, Separator};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            column()
                .max_w(px(600.0))
                .gap(px(16.0))
                .child("Account")
                .child(Separator::new())
                .child(
                    row()
                        .h(px(28.0))
                        .child(div().child("Docs"))
                        .child(Separator::new().orientation(Orientation::Vertical))
                        .child(div().child("Support")),
                )
        },
        cx,
    )
}
