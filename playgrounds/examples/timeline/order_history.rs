use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{IconName, Timeline, TimelineItem, TimelineStatus};

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(420.0)).child(
        Timeline::new("order").label("Order history").items([
            TimelineItem::new("Order on its way")
                .description("Left the distribution center in Campinas.")
                .icon(IconName::LocalShipping)
                .status(TimelineStatus::Current)
                .time("14 Nov, 08:42"),
            TimelineItem::new("Payment confirmed")
                .description("Pix of R$ 1,280.00 received.")
                .icon(IconName::Check)
                .status(TimelineStatus::Success)
                .time("13 Nov, 16:05"),
            TimelineItem::new("Order created")
                .icon(IconName::Add)
                .time("13 Nov, 15:32"),
        ]),
    )
}
