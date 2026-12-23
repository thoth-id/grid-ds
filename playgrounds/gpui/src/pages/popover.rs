use super::{column, matrix, still};
use gpui::{AnyView, App, Div, Window, div, prelude::*, px};
use grid_gpui::{ActiveTheme, Align, Button, ButtonVariant, Popover, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Align", view: align },
];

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

fn align(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["start", "end"], &["auto width", "width 280"], cx, |size, column| {
                let popover = Popover::new(("align", size * 2 + column))
                    .trigger(Button::new(("align-trigger", size * 2 + column), "Share"))
                .label("Share")
                .align(if column == 0 { Align::Start } else { Align::End })
                .child("Anyone with the link can view.");

                if size == 1 { popover.width(px(280.0)) } else { popover }.into_any_element()
            })
        },
        cx,
    )
}
