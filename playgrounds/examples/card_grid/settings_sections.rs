use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{
    Button, Card, CardDescription, CardFooter, CardGrid, CardHeader, CardTitle,
};

pub fn example() -> impl IntoElement {
    let section = |title: &'static str, description: &'static str, action: &'static str| {
        Card::new()
            .child(
                CardHeader::new()
                    .child(CardTitle::new(title))
                    .child(CardDescription::new(description)),
            )
            .child(CardFooter::new().child(Button::new(title, action)))
    };

    div().w_full().child(
        CardGrid::new("settings")
            .min_width(px(220.0))
            .child(section("Profile", "Your name and photo", "Edit profile"))
            .child(section("Billing", "Plan and invoices", "Manage billing"))
            .child(section("Team", "Members and roles", "Invite people")),
    )
}
