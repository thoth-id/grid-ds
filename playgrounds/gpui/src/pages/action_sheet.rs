use super::{block, column, phone, row};
use gpui::{AnyView, App, AppContext, Context, Div, FontWeight, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{
    ActionSheet, ActionTone, ActiveTheme, Button, IconName, OpenHandle, SheetAction,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Layouts", view: layouts },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Page { profile: OpenHandle::new(cx) }).into()
}

struct Page {
    profile: OpenHandle,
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

struct Layouts {
    handles: [OpenHandle; 3],
}

fn layouts(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| Layouts {
        handles: [OpenHandle::new(cx), OpenHandle::new(cx), OpenHandle::new(cx)],
    })
    .into()
}

impl Layouts {
    /// A 390 by 420 phone with the button that opens its sheet.
    fn phone(
        &self,
        index: usize,
        caption: &'static str,
        title: &'static str,
        text: &'static str,
        button: &'static str,
        sheet: ActionSheet,
        cx: &App,
    ) -> Div {
        let colors = &cx.theme().colors;
        let handle = self.handles[index].clone();

        block(
            caption,
            div()
                .relative()
                .flex_none()
                .w(px(390.0))
                .h(px(420.0))
                .border_1()
                .border_color(colors.line)
                .bg(colors.bg)
                .overflow_hidden()
                .child(
                    back(title, text, colors.ink_muted).child(
                        Button::new(("open", index), button)
                            .on_click(move |_, window, cx| handle.open(window, cx)),
                    ),
                )
                .child(sheet.contained(true).handle(&self.handles[index])),
            cx,
        )
    }
}

impl Render for Layouts {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        row()
            .items_start()
            .child(self.phone(
                0,
                "Actions",
                "Order 4807",
                "Good Price Market, R$ 212,35. On the way.",
                "Order actions",
                ActionSheet::new("actions", "Order 4807")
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
                cx,
            ))
            .child(self.phone(
                1,
                "Description",
                "Profile",
                "Marina Costa, marina.costa@email.com.br",
                "More options",
                ActionSheet::new("description", "Profile options")
                    .description("Signing out ends the session on this device.")
                    .actions([
                        SheetAction::new("Edit profile").icon(IconName::Edit),
                        SheetAction::new("Sign out")
                            .icon(IconName::Logout)
                            .tone(ActionTone::Danger),
                    ])
                    .cancel_label("Cancel"),
                cx,
            ))
            .child(self.phone(
                2,
                "Custom cancel",
                "Receipt",
                "Order 4807, paid with Pix.",
                "Share receipt",
                ActionSheet::new("custom", "Receipt")
                    .actions([
                        SheetAction::new("Share order").icon(IconName::Share),
                        SheetAction::new("Copy link").icon(IconName::ContentCopy),
                    ])
                    .cancel_label("Close"),
                cx,
            ))
    }
}
