use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{Banner, BannerContent, IconName};

pub fn example() -> impl IntoElement {
    div().w_full().child(
        Banner::new("trial")
            .icon(IconName::Schedule)
            .child(BannerContent::new("Your trial ends in 3 days.")),
    )
}
