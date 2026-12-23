use super::{column, matrix, row, still, variant};
use gpui::{AnyView, App, Div, IntoElement, Window, prelude::*, px};
use grid_gpui::{ActionTone, ActiveTheme, Button, ButtonVariant, IconName, Size, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Variants", view: variants },
    super::Tab { label: "Sizes", view: sizes },
    super::Tab { label: "States", view: states },
];

const VARIANTS: [&str; 3] = ["primary", "secondary", "ghost"];

fn variants(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&VARIANTS, &["neutral", "danger"], cx, |tone, column| {
                Button::new(("variant", tone * 3 + column), "Button")
                    .variant(variant(column))
                    .tone(if tone == 0 { ActionTone::Neutral } else { ActionTone::Danger })
                    .into_any_element()
            })
        },
        cx,
    )
}

fn sizes(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["sm", "md", "lg"], &VARIANTS, cx, |row, size| {
                Button::new(("size", row * 3 + size), "Button")
                    .variant(variant(row))
                    .size([Size::Sm, Size::Md, Size::Lg][size])
                    .into_any_element()
            })
        },
        cx,
    )
}

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["default", "icon", "loading", "disabled"], &VARIANTS, cx, |row, state| {
                let button = Button::new(("state", row * 4 + state), "Button").variant(variant(row));

                match state {
                    1 => button.icon(IconName::CalendarToday),
                    2 => button.loading(true),
                    3 => button.disabled(true),
                    _ => button,
                }
                .into_any_element()
            })
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
}

fn render(_window: &mut Window, cx: &mut App) -> Div {
    column()
        .child(
            row()
                .child(Button::new("save", "Save changes").variant(ButtonVariant::Primary))
                .child(Button::new("cancel", "Cancel"))
                .child(Button::new("skip", "Skip").variant(ButtonVariant::Ghost))
                .child(
                    Button::new("delete-project", "Delete project")
                        .variant(ButtonVariant::Primary)
                        .tone(ActionTone::Danger),
                ),
        )
        .child(
            row()
                .child(Button::new("remove", "Remove").tone(ActionTone::Danger))
                .child(
                    Button::new("discard", "Discard")
                        .variant(ButtonVariant::Ghost)
                        .tone(ActionTone::Danger),
                )
                .child(
                    Button::new("delete", "Delete")
                        .tone(ActionTone::Danger)
                        .icon(IconName::Delete),
                )
                .child(
                    Button::new("disabled-danger", "Disabled")
                        .variant(ButtonVariant::Ghost)
                        .tone(ActionTone::Danger)
                        .disabled(true),
                ),
        )
        .child(
            row()
                .child(Button::new("small", "Small").size(Size::Sm))
                .child(
                    Button::new("large", "Large")
                        .size(Size::Lg)
                        .variant(ButtonVariant::Primary),
                )
                .child(Button::new("schedule", "Schedule").icon(IconName::CalendarToday))
                .child(
                    Button::new("saving", "Saving")
                        .variant(ButtonVariant::Primary)
                        .loading(true),
                )
                .child(Button::new("disabled", "Disabled").disabled(true)),
        )
        .child(
            column()
                .w(px(280.0))
                .gap(tokens::SPACE_2)
                .p(tokens::SPACE_3)
                .border_1()
                .border_color(cx.theme().colors.line)
                .child(
                    Button::new("allow", "Allow")
                        .variant(ButtonVariant::Primary)
                        .block(true),
                )
                .child(Button::new("deny", "Deny").block(true)),
        )
}
