use super::{row, still};
use gpui::{AnyView, App, Window, div, prelude::*};
use grid_gpui::{ActiveTheme, Size, Spinner};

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
