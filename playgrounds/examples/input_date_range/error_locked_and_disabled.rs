use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Date, DateRange, InputDateRange, tokens};

pub fn example() -> impl IntoElement {
    let period = Date::new(2026, 12, 1)
        .zip(Date::new(2026, 12, 18))
        .map(|(start, end)| DateRange { start, end });

    div()
        .flex()
        .flex_col()
        .gap(tokens::SPACE_4)
        .w(px(320.0))
        .child(
            InputDateRange::new("report")
                .label("Report period")
                .error("Pick a period."),
        )
        .child(
            InputDateRange::new("closed")
                .label("Closed month")
                .value(period)
                .locked(true),
        )
        .child(
            InputDateRange::new("old")
                .label("Old period")
                .value(period)
                .disabled(true),
        )
}
