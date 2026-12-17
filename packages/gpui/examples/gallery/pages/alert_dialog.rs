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
                "Excluir o projeto Relatório do 4º trimestre?",
                "Isso remove o projeto e seus 12 arquivos para sempre. Não é possível desfazer.",
            )
            .destructive(true)
            .action_label("Excluir projeto")
            .cancel_label("Cancelar")
            .trigger(
                Button::new("open-delete", "Excluir projeto")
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
                "Excluir o projeto Orçamento 2027?",
                "O projeto será removido da conta de Ana Lima.",
            )
            .destructive(true)
            .action_label("Excluir projeto")
            .cancel_label("Cancelar")
            .trigger(Button::new("open-fail", "Excluir com falha"))
            .on_action(|_, cx| {
                ActionResult::Wait(cx.spawn(async move |cx| {
                    cx.background_executor().timer(Duration::from_millis(400)).await;
                    Err("Não foi possível excluir o projeto. O servidor não respondeu.".into())
                }))
            }),
        )
}
