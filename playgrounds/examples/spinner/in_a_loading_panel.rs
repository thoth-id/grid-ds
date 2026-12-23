use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Card, CardContent, Size, Spinner, tokens};

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(360.0)).child(
        Card::new().child(
            CardContent::new().child(
                div().flex().justify_center().p(tokens::SPACE_8).child(
                    Spinner::new("report")
                        .label("Loading the report")
                        .size(Size::Lg),
                ),
            ),
        ),
    )
}
