use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{InputTime, Time, tokens};

pub fn example() -> impl IntoElement {
    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_4)
        .w(px(200.0))
        .child(
            InputTime::new("start")
                .label("Start")
                .error("Pick a start time."),
        )
        .child(
            InputTime::new("opens")
                .label("Opens at")
                .value(Time::new(8, 0))
                .locked(true),
        )
        .child(
            InputTime::new("closes")
                .label("Closes at")
                .value(Time::new(18, 0))
                .disabled(true),
        )
}
