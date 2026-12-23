use super::{column, matrix, still};
use gpui::{AnyView, App, Window, div, prelude::*, px, relative};
use grid_gpui::{Skeleton, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Shapes", view: shapes },
];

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

fn shapes(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(
                &["skeleton"],
                &["text", "short text", "heading", "avatar", "card"],
                cx,
                |row, _| {
                    let skeleton = Skeleton::new();
                    let skeleton = match row {
                        1 => skeleton.width(relative(0.6)),
                        2 => skeleton.width(px(160.0)).height(px(20.0)),
                        3 => skeleton.width(px(32.0)).height(px(32.0)),
                        4 => skeleton.height(px(96.0)),
                        _ => skeleton,
                    };

                    div().w(px(280.0)).child(skeleton).into_any_element()
                },
            )
        },
        cx,
    )
}
