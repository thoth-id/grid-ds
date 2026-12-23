use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Card, CardContent};

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(360.0)).child(
        Card::new().child(
            CardContent::new().child("Your export is ready. It stays available for 7 days."),
        ),
    )
}
