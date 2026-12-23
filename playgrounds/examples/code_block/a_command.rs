use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::CodeBlock;

pub fn example() -> impl IntoElement {
    div()
        .w_full()
        .max_w(px(480.0))
        .child(CodeBlock::new("install", "pnpm add @thoth-dev/grid-ds"))
}
