use super::{column, still};
use gpui::{AnyView, App, Window, prelude::*, px, relative};
use grid_gpui::{Skeleton, tokens};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            column()
                .max_w(px(420.0))
                .gap(tokens::SPACE_2)
                .child(Skeleton::new().width(px(160.0)).height(px(20.0)))
                .child(Skeleton::new())
                .child(Skeleton::new().width(relative(0.8)))
                .child(Skeleton::new().width(px(32.0)).height(px(32.0)))
        },
        cx,
    )
}
