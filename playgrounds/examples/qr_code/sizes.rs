use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::QrCode;

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .flex_wrap()
        .items_end()
        .gap(px(24.0))
        .child(QrCode::new("small", "https://example.com").size(px(160.0)))
        .child(QrCode::new("default", "https://example.com"))
        .child(QrCode::new("large", "https://example.com").size(px(240.0)))
}
