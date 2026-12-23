use gpui::IntoElement;
use grid_gpui::QrCode;

pub fn example() -> impl IntoElement {
    QrCode::new("too-long", "a".repeat(413))
}
