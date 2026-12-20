use super::still;
use gpui::{AnyView, App, FontWeight, Window, div, prelude::*, px};
use grid_gpui::{
    ActiveTheme, Badge, Button, ButtonVariant, Card, CardContent, CardDescription, CardFooter,
    CardHeader, CardTitle, Size, StyledExt, Tone, tokens,
};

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
