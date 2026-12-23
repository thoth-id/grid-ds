use super::{matrix, row, still};
use gpui::{AnyView, App, Window, div, prelude::*};
use grid_gpui::{ActiveTheme, Size, Spinner};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Sizes", view: sizes },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            row()
                .children(
                    [Size::Sm, Size::Md, Size::Lg]
                        .map(|size| Spinner::new(format!("spinner-{size:?}")).size(size)),
                )
                .child(
                    div()
                        .text_color(cx.theme().colors.ink_muted)
                        .child("Loading invoices"),
                )
        },
        cx,
    )
}

fn sizes(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["sm", "md", "lg"], &["alone", "with text"], cx, |row_index, column| {
                let spinner = Spinner::new(("spinner", row_index * 3 + column))
                    .size([Size::Sm, Size::Md, Size::Lg][column]);

                if row_index == 0 {
                    spinner.into_any_element()
                } else {
                    row()
                        .child(spinner)
                        .child(div().text_color(cx.theme().colors.ink_muted).child("Loading"))
                        .into_any_element()
                }
            })
        },
        cx,
    )
}
