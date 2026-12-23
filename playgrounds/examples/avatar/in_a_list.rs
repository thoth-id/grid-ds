use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Avatar, List, ListLeading, ListRow};

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(420.0)).child(
        List::new("team").label("Team").children([
            ListRow::new("carla", "Carla Dias")
                .description("Design")
                .child(ListLeading::new().child(Avatar::new().name("Carla Dias"))),
            ListRow::new("diego", "Diego Rocha")
                .description("Support")
                .child(ListLeading::new().child(Avatar::new().name("Diego Rocha"))),
        ]),
    )
}
