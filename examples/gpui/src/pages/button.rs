use super::{column, row, still};
use gpui::{AnyView, App, Div, Window, prelude::*, px};
use grid_gpui::{ActionTone, ActiveTheme, Button, ButtonVariant, IconName, Size, tokens};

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
