use super::{matrix, still};
use gpui::{AnyView, App, FontWeight, Window, div, prelude::*, px};
use grid_gpui::{
    ActiveTheme, Badge, Button, ButtonVariant, Card, CardContent, CardDescription, CardFooter,
    CardHeader, CardTitle, Size, StyledExt, Tone, tokens,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Layouts", view: layouts },
];

fn layouts(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["preview"], &["title", "description", "actions", "footer"], cx, |layout, _| {
                let header = CardHeader::new().child(CardTitle::new("Monthly usage"));
                let header = if layout > 0 {
                    header.child(CardDescription::new("1 to 31 December"))
                } else {
                    header
                };
                let header = if layout == 2 {
                    header.actions(Badge::new("82% used").tone(Tone::Warning))
                } else {
                    header
                };
                let card = Card::new()
                    .child(header)
                    .child(CardContent::new().child("8.2 GB of 10 GB"));
                let card = if layout == 3 {
                    card.child(
                        CardFooter::new()
                            .child(
                                Button::new("details", "Details")
                                    .size(Size::Sm)
                                    .variant(ButtonVariant::Ghost),
                            )
                            .child(
                                Button::new("upgrade", "Upgrade")
                                    .size(Size::Sm)
                                    .variant(ButtonVariant::Primary),
                            ),
                    )
                } else {
                    card
                };

                div().w(px(320.0)).child(card).into_any_element()
            })
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            div().child(
                Card::new()
                    .child(
                        CardHeader::new()
                            .child(CardTitle::new("Monthly usage"))
                            .child(CardDescription::new("1 to 31 December"))
                            .actions(Badge::new("82% used").tone(Tone::Warning)),
                    )
                    .child(
                        CardContent::new().child(
                            div()
                                .flex()
                                .items_baseline()
                                .child(
                                    div()
                                        .text_size(px(28.0))
                                        .line_height(px(34.0))
                                        .font_weight(FontWeight::SEMIBOLD)
                                        .child("8.2 GB"),
                                )
                                .child(
                                    div()
                                        .text_style(tokens::TEXT_BODY)
                                        // GPUI lines the boxes up at the bottom, not at the baseline:
                                        // this height puts the baseline where the 34px line has it.
                                        .line_height(px(23.5))
                                        .text_color(cx.theme().colors.ink_muted)
                                        .child(" of 10 GB"),
                                ),
                        ),
                    )
                    .child(
                        CardFooter::new()
                            .child(
                                Button::new("details", "Details")
                                    .size(Size::Sm)
                                    .variant(ButtonVariant::Ghost),
                            )
                            .child(
                                Button::new("upgrade", "Upgrade")
                                    .size(Size::Sm)
                                    .variant(ButtonVariant::Primary),
                            ),
                    ),
            )
        },
        cx,
    )
}
