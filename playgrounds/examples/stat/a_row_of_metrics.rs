use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{CardGrid, Stat};

pub fn example() -> impl IntoElement {
    div().w_full().child(
        CardGrid::new("metrics")
            .min_width(px(160.0))
            .child(Stat::new("Revenue", "R$ 248,310"))
            .child(Stat::new("Orders", "1,482"))
            .child(Stat::new("Refund rate", "2.3%")),
    )
}
