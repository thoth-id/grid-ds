use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Avatar, Badge, List, ListLeading, ListRow, ListTrailing, Tone};

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(480.0)).child(
        List::new("members").label("Members").children([
            ListRow::new("ana", "Ana Souza")
                .description("ana@acme.com")
                .child(ListLeading::new().child(Avatar::new().name("Ana Souza")))
                .child(ListTrailing::new().child(Badge::new("Owner"))),
            ListRow::new("bruno", "Bruno Lima")
                .description("bruno@acme.com")
                .child(ListLeading::new().child(Avatar::new().name("Bruno Lima")))
                .child(ListTrailing::new().child(Badge::new("Invited").tone(Tone::Warning))),
        ]),
    )
}
