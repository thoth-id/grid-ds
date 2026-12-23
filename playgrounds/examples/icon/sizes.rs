use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Icon, IconName, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .items_center()
        .gap(tokens::SPACE_4)
        .child(Icon::new(IconName::Star))
        .child(Icon::new(IconName::Star).size(px(20.0)))
        .child(Icon::new(IconName::Star).size(px(24.0)))
        .child(Icon::new(IconName::Star).size(px(40.0)))
}
