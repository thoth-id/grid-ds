use super::{row, still};
use gpui::{AnyView, App, Window, prelude::*, px};
use grid_gpui::{Icon, IconName};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            row().children(
                IconName::ALL
                    .iter()
                    .map(|name| Icon::new(*name).size(px(20.0))),
            )
        },
        cx,
    )
}
