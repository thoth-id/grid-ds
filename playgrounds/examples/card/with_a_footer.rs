use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{
    Button, ButtonVariant, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle,
};

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(360.0)).child(
        Card::new()
            .child(
                CardHeader::new()
                    .child(CardTitle::new("Monthly usage"))
                    .child(CardDescription::new("1 to 31 December")),
            )
            .child(CardContent::new().child("8.2 GB of 10 GB"))
            .child(CardFooter::new().child(
                Button::new("upgrade", "Upgrade").variant(ButtonVariant::Primary),
            )),
    )
}
