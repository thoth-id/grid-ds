use super::{row, still};
use gpui::{AnyView, App, Div, Window, prelude::*};
use grid_gpui::{ActionResult, ActionTone, AlertDialog, Button, ButtonVariant};
use std::time::Duration;

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
}

fn render(_window: &mut Window, _cx: &mut App) -> Div {
    row()
        .child(
            AlertDialog::new(
                "delete",
                "Delete the project Q4 report?",
                "This removes the project and its 12 files for good. You cannot undo this.",
            )
            .default_open(true)
            .destructive(true)
            .action_label("Delete project")
            .cancel_label("Cancel")
            .trigger(
                Button::new("open-delete", "Delete project")
                    .variant(ButtonVariant::Primary)
                    .tone(ActionTone::Danger),
            )
            .on_action(|_, cx| {
                ActionResult::Wait(cx.spawn(async move |cx| {
                    cx.background_executor().timer(Duration::from_millis(500)).await;
                    Ok(())
                }))
            }),
        )
        .child(
            AlertDialog::new(
                "fail",
                "Delete the project 2027 budget?",
                "The project will be removed from the account of Ana Lima.",
            )
            .destructive(true)
            .action_label("Delete project")
            .trigger(Button::new("open-fail", "Delete with failure"))
            .on_action(|_, cx| {
                ActionResult::Wait(cx.spawn(async move |cx| {
                    cx.background_executor().timer(Duration::from_millis(400)).await;
                    Err("Could not delete the project. The server did not respond.".into())
                }))
            }),
        )
}
