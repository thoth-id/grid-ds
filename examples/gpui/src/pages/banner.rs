use super::{column, still};
use gpui::{AnyView, App, Window, prelude::*, px};
use grid_gpui::{
    ActionTone, Banner, BannerContent, BannerTitle, BannerTone, Button, ButtonVariant, Size,
};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, _| {
            column()
                .mx(px(-16.0))
                .mt(px(-16.0))
                .gap(px(12.0))
                .child(
                    Banner::new("info")
                        .tone(BannerTone::Info)
                        .dismissible(true)
                        .child(BannerContent::new(
                            "Version 4.2 is here with reports by period.",
                        ))
                        .actions(Button::new("news", "What's new").size(Size::Sm)),
                )
                .child(
                    Banner::new("neutral")
                        .child(BannerTitle::new("Read-only mode."))
                        .child(BannerContent::new(
                            "You can view the orders but not change them.",
                        ))
                        .actions(Button::new("edit", "Request edit access").size(Size::Sm)),
                )
                .child(
                    Banner::new("warning")
                        .tone(BannerTone::Warning)
                        .dismissible(true)
                        .child(BannerTitle::new("Scheduled maintenance."))
                        .child(BannerContent::new(
                            "The system will be down on Sunday, from 2 to 4 am.",
                        )),
                )
                .child(
                    Banner::new("danger")
                        .tone(BannerTone::Danger)
                        .child(BannerTitle::new("Payment declined."))
                        .child(BannerContent::new(
                            "Update your payment method by November 15 to keep your access.",
                        ))
                        .actions(
                            Button::new("card", "Update card")
                                .size(Size::Sm)
                                .variant(ButtonVariant::Primary)
                                .tone(ActionTone::Danger),
                        ),
                )
        },
        cx,
    )
}
