use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{Banner, BannerContent, BannerTitle, BannerTone, Button, Size};

pub fn example() -> impl IntoElement {
    div().w_full().child(
        Banner::new("read-only")
            .tone(BannerTone::Warning)
            .child(BannerTitle::new("Read-only mode."))
            .child(BannerContent::new("You cannot change orders."))
            .actions(Button::new("access", "Request access").size(Size::Sm)),
    )
}
