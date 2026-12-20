use super::{column, row};
use gpui::{AnyView, App, AppContext, Context, Div, FontWeight, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{
    ActionSheet, ActionTone, ActiveTheme, Button, IconName, OpenHandle, SheetAction,
};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page { profile: OpenHandle::new(cx) }).into()
}

struct Page {
    profile: OpenHandle,
}

/// Returns a 390 by 588 phone: the sheets open inside it.
fn phone(cx: &App) -> Div {
    let colors = &cx.theme().colors;

    div()
        .relative()
        .flex_none()
        .w(px(390.0))
        .h(px(588.0))
        .border_1()
        .border_color(colors.line)
        .bg(colors.bg)
        .overflow_hidden()
}

fn back(title: &'static str, text: &'static str, muted: gpui::Hsla) -> Div {
    column()
        .gap(px(16.0))
        .p(px(16.0))
        .child(div().text_size(px(20.0)).font_weight(FontWeight::SEMIBOLD).child(title))
        .child(div().text_color(muted).child(text))
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let muted = cx.theme().colors.ink_muted;
        let profile = self.profile.clone();

        row()
            .items_start()
            .gap(px(16.0))
            .child(
                phone(cx)
                    .child(back("Order 4807", "Good Price Market, R$ 212,35. On the way.", muted))
                    .child(
                        ActionSheet::new("order", "Order 4807")
                            .contained(true)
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
                phone(cx)
                    .child(
                        back("Profile", "Marina Costa, marina.costa@email.com.br", muted).child(
                            Button::new("profile-open", "More options")
                                .on_click(move |_, window, cx| profile.open(window, cx)),
                        ),
                    )
                    .child(
                        ActionSheet::new("profile", "Profile options")
                            .contained(true)
                            .handle(&self.profile)
                            .description("Signing out ends the session on this device.")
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
}
