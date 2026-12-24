use gpui::{IntoElement, div, prelude::*, px};
use grid_gpui::{
    Badge, Card, CardContent, CardHeader, CardTitle, Group, GroupLayout, Tone,
};

pub fn example() -> impl IntoElement {
    let metric = |title: &'static str, value: &'static str| {
        Card::new()
            .child(CardHeader::new().child(CardTitle::new(title)))
            .child(CardContent::new().child(value))
    };
    let changed = |title: &'static str, value: &'static str, change: &'static str, tone| {
        Card::new()
            .child(
                CardHeader::new()
                    .child(CardTitle::new(title))
                    .actions(Badge::new(change).tone(tone)),
            )
            .child(CardContent::new().child(value))
    };

    div().w_full().child(
        Group::new("metrics")
            .layout(GroupLayout::Grid)
            .min_width(px(180.0))
            .child(metric("Revenue", "R$ 48.2k"))
            .child(metric("Customers", "1,284"))
            .child(changed("Churn", "2.1%", "+0.4%", Tone::Danger))
            .child(changed("Open tickets", "37", "-12", Tone::Success)),
    )
}
