use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Timeline, TimelineItem};

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(420.0)).child(
        Timeline::new("releases")
            .label("Releases")
            .max_items(2)
            .items([
                TimelineItem::new("Version 4.2 released").time("14 Nov"),
                TimelineItem::new("Version 4.1 released").time("30 Oct"),
                TimelineItem::new("Version 4.0 released").time("02 Oct"),
                TimelineItem::new("Version 3.9 released").time("11 Sep"),
                TimelineItem::new("Version 3.8 released").time("20 Aug"),
            ]),
    )
}
