use gpui::{IntoElement, div, prelude::*};
use grid_gpui::{BarChart, Orientation};

pub fn example() -> impl IntoElement {
    div().w_full().child(
        BarChart::new("channels")
            .categories([
                "Online store",
                "Mobile app",
                "Marketplace",
                "WhatsApp",
                "Physical store",
            ])
            .data([420.0, 310.0, 180.0, 95.0, 60.0])
            .label("Orders by channel")
            .name("Orders")
            .orientation(Orientation::Horizontal),
    )
}
