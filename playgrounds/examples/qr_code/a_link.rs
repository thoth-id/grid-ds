use gpui::IntoElement;
use grid_gpui::QrCode;

pub fn example() -> impl IntoElement {
    QrCode::new("link", "https://example.com").label("QR code for example.com")
}
