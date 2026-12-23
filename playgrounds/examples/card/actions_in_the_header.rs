use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, Tone};

pub fn example() -> impl IntoElement {
    div().w_full().max_w(px(360.0)).child(
        Card::new()
            .child(
                CardHeader::new()
                    .child(CardTitle::new("Team members"))
                    .child(CardDescription::new("4 of 5 seats used"))
                    .actions(Badge::new("Almost full").tone(Tone::Warning)),
            )
            .child(CardContent::new().child("Ana, Bruno, Carla and Diego.")),
    )
}
