use super::{column, still};
use gpui::{AnyView, App, Div, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, Align, Button, ButtonVariant, Popover, tokens};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
}

fn render(_window: &mut Window, cx: &mut App) -> Div {
    let colors = cx.theme().colors.clone();
    let share = Popover::new("share").trigger(Button::new("share-trigger", "Share"))
        .label("Share")
        .default_open(true)
        .child(
            column()
                .gap(tokens::SPACE_3)
                .child(
                    div()
                        .text_color(colors.ink_muted)
                        .child("Anyone with the link can view."),
                )
                .child(
                    div()
                        .flex()
                        .child(
                            div()
                                .flex_1()
                                .flex()
                                .items_center()
                                .px(tokens::SPACE_3)
                                .border_1()
                                .border_color(colors.line)
                                .bg(colors.surface)
                                .child("grid.app/p/42"),
                        )
                        .child(
                            Button::new("copy", "Copy").variant(ButtonVariant::Primary),
                        ),
                ),
        );
    let aligned = Popover::new("aligned").trigger(Button::new("aligned-trigger", "Align end"))
        .align(Align::End)
        .width(px(220.0))
        .child("Opens under the right edge of the trigger.");

    column().child(
        div()
            .flex()
            .gap(tokens::SPACE_3)
            .child(share)
            // Align end is for a trigger near the right edge, so the panel opens inward.
            .child(div().ml_auto().child(aligned)),
    )
}
