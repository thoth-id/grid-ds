use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{ActionTone, IconName, List, ListRow};

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(480.0)).child(
        List::new("data").label("Data").children([
            ListRow::new("exports", "Beta exports")
                .description("Not available on your plan.")
                .icon(IconName::Download)
                .muted(true),
            ListRow::new("wipe", "Delete all data")
                .icon(IconName::Delete)
                .tone(ActionTone::Danger)
                .on_click(|_, _, _| {}),
        ]),
    )
}
