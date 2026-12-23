use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Timeline, TimelineItem};

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(420.0)).child(
        Timeline::new("recent")
            .label("Recent activity")
            .compact(true)
            .items([
                TimelineItem::new("Marina Souza changed the address")
                    .time("14 Nov, 09:10"),
                TimelineItem::new("Bruno Lima added a note")
                    .time("13 Nov, 17:20"),
                TimelineItem::new("Ana Souza created the order")
                    .time("13 Nov, 15:32"),
            ]),
    )
}
