use super::{column, matrix, row, still};
use gpui::{AnyView, App, Window, div, prelude::*, px};
use grid_gpui::{Orientation, Separator};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Orientations", view: orientations },
];

fn orientations(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["preview"], &["horizontal", "vertical"], cx, |orientation, _| {
                if orientation == 0 {
                    column()
                        .w(px(320.0))
                        .gap(px(16.0))
                        .child("Account")
                        .child(Separator::new())
                        .child("Billing")
                        .into_any_element()
                } else {
                    row()
                        .h(px(28.0))
                        .child(div().child("Docs"))
                        .child(Separator::new().orientation(Orientation::Vertical))
                        .child(div().child("Support"))
                        .child(Separator::new().orientation(Orientation::Vertical))
                        .child(div().child("Pricing"))
                        .into_any_element()
                }
            })
        },
        cx,
    )
}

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
