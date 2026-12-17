use super::{row, still};
use gpui::{AnyView, App, Window, prelude::*};
use grid_gpui::{Size, Spinner};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            row().children(
                [Size::Sm, Size::Md, Size::Lg]
                    .map(|size| Spinner::new(format!("spinner-{size:?}")).size(size)),
            )
        },
        cx,
    )
}
