use super::{column, row, still};
use gpui::{AnyView, App, Div, Window, div, prelude::*, px};
use grid_gpui::{ActionSheet, ActionTone, ActiveTheme, Button, IconName, SheetAction};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
}

fn page(title: &'static str, text: &'static str, muted: gpui::Hsla) -> Div {
    column()
        .p(px(16.0))
        .child(div().text_size(px(20.0)).font_weight(gpui::FontWeight::SEMIBOLD).child(title))
        .child(div().text_color(muted).child(text))
}

fn render(_window: &mut Window, cx: &mut App) -> Div {
    let muted = cx.theme().colors.ink_muted;

    row()
        .items_start()
        .child(
            page("Order 4807", "Good Price Market, R$ 212,35. On the way.", muted).child(
                ActionSheet::new("order", "Order 4807")
                    .default_open(true)
                    .actions([
                        SheetAction::new("Share order").icon(IconName::Share),
                        SheetAction::new("Repeat order").icon(IconName::Replay),
                        SheetAction::new("Talk to support")
                            .icon(IconName::SupportAgent)
                            .disabled(true),
                        SheetAction::new("Cancel order")
                            .icon(IconName::Delete)
                            .tone(ActionTone::Danger),
                    ])
                    .cancel_label("Cancel"),
            ),
        )
        .child(
            page("Profile", "Marina Costa, marina.costa@email.com.br", muted).child(
                ActionSheet::new("profile", "Profile options")
                    .description("Signing out ends the session on this device.")
                    .trigger(Button::new("profile-open", "More options"))
                    .actions([
                        SheetAction::new("Edit profile").icon(IconName::Edit),
                        SheetAction::new("Sign out")
                            .icon(IconName::Logout)
                            .tone(ActionTone::Danger),
                    ])
                    .cancel_label("Cancel"),
            ),
        )
}
