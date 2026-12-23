use super::{matrix, row, still};
use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, prelude::*};
use grid_gpui::{ActionResult, ActionTone, Button, ButtonVariant, Confirm, ConfirmOptions};
use std::time::Duration;

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Variants", view: variants },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page { answer: "" }).into()
}

struct Page {
    answer: &'static str,
}

impl Page {
    fn ask(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let options = ConfirmOptions::new("Archive the project Q4 report?", "You can restore it later.")
            .action_label("Archive");
        let answer = Confirm::ask(options, window, cx);

        cx.spawn(async move |page, cx| {
            let confirmed = answer.await;

            page.update(cx, |page, cx| {
                page.answer = if confirmed { "Archived" } else { "Kept" };
                cx.notify();
            })
            .ok();
        })
        .detach();
    }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        row()
            .child(
                Confirm::new(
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
                Confirm::new(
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
            .child(Button::new("ask", "Ask from code").on_click(cx.listener(|page, _, window, cx| page.ask(window, cx))))
            .child(Button::new("alert", "Alert from code").on_click(|_, window, cx| {
                let closed = Confirm::alert(
                    ConfirmOptions::new("Session expired", "Sign in again to go on."),
                    window,
                    cx,
                );

                cx.spawn(async move |_| closed.await).detach();
            }))
            .child(self.answer)
    }
}

fn variants(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["default", "destructive"], &["succeeds", "fails"], cx, |result, variant| {
                let destructive = variant == 1;
                let fails = result == 1;
                let trigger = Button::new(("open", result * 2 + variant), "Open");

                Confirm::new(
                    ("variant", result * 2 + variant),
                    if destructive {
                        "Delete the project Q4 report?"
                    } else {
                        "Archive the project Q4 report?"
                    },
                    if destructive {
                        "This removes the project and its 12 files for good. You cannot undo this."
                    } else {
                        "The project moves to the archive. You can restore it later."
                    },
                )
                .destructive(destructive)
                .action_label(if destructive { "Delete project" } else { "Archive project" })
                .cancel_label("Cancel")
                .trigger(if destructive {
                    trigger.variant(ButtonVariant::Primary).tone(ActionTone::Danger)
                } else {
                    trigger
                })
                .on_action(move |_, cx| {
                    ActionResult::Wait(cx.spawn(async move |cx| {
                        cx.background_executor().timer(Duration::from_millis(400)).await;

                        if fails {
                            Err("Could not complete the action. The server did not respond.".into())
                        } else {
                            Ok(())
                        }
                    }))
                })
                .into_any_element()
            })
        },
        cx,
    )
}
