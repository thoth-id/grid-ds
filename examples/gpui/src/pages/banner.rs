use super::{column, matrix, still};
use gpui::{AnyElement, AnyView, App, Window, prelude::*, px};
use grid_gpui::{
    ActionTone, Banner, BannerContent, BannerTitle, BannerTone, Button, ButtonVariant, Size,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Tones", view: tones },
    super::Tab { label: "Layouts", view: layouts },
];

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

const TONES: [BannerTone; 4] = [
    BannerTone::Neutral,
    BannerTone::Info,
    BannerTone::Warning,
    BannerTone::Danger,
];

fn specimen(
    id: (&'static str, usize),
    tone: BannerTone,
    title: Option<&'static str>,
    content: &'static str,
    dismissible: bool,
    actions: bool,
) -> AnyElement {
    let mut banner = Banner::new(id).tone(tone).dismissible(dismissible);

    if let Some(title) = title {
        banner = banner.child(BannerTitle::new(title));
    }

    banner = banner.child(BannerContent::new(content));

    if actions {
        banner = banner.actions(Button::new(id, "Request edit access").size(Size::Sm));
    }

    column().w(px(560.0)).child(banner).into_any_element()
}

fn tones(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(
                &["title and content"],
                &["neutral", "info", "warning", "danger"],
                cx,
                |row, _| {
                    specimen(
                        ("tone", row),
                        TONES[row],
                        Some("Scheduled maintenance."),
                        "The system will be down on Sunday, from 2 to 4 am.",
                        false,
                        false,
                    )
                },
            )
        },
        cx,
    )
}

fn layouts(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(
                &["neutral"],
                &["content only", "title and content", "dismissible", "with actions"],
                cx,
                |row, _| {
                    let id = ("layout", row);
                    let title = Some("Read-only mode.");
                    let content = "You can view the orders but not change them.";

                    match row {
                        0 => specimen(id, BannerTone::Neutral, None, content, false, false),
                        1 => specimen(id, BannerTone::Neutral, title, content, false, false),
                        2 => specimen(id, BannerTone::Neutral, title, content, true, false),
                        _ => specimen(id, BannerTone::Neutral, title, content, false, true),
                    }
                },
            )
        },
        cx,
    )
}
