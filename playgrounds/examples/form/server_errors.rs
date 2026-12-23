use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{
    Bind, Form, FormField, FormState, FormSubmit, InputEmail, InputState, SubmitError,
};
use std::cell::Cell;
use std::time::Duration;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
enum Invite {
    Email,
}

struct ServerErrors {
    form: Entity<FormState<Invite>>,
    email: Entity<InputState>,
    sent: bool,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| {
        let email = cx.new(|cx| InputState::new(window, cx));
        let view = cx.weak_entity();
        let attempts = Cell::new(0);
        let form = cx.new(|cx| {
            FormState::new()
                .field(
                    FormField::text(Invite::Email, &email)
                        .label("Email")
                        .required(true)
                        .email(true),
                    window,
                    cx,
                )
                .on_submit(move |_, _, cx| {
                    let view = view.clone();
                    let attempt = attempts.get();

                    attempts.set(attempt + 1);
                    cx.spawn(async move |cx| {
                        cx.background_executor()
                            .timer(Duration::from_millis(600))
                            .await;

                        if attempt == 0 {
                            return Err(SubmitError::new()
                                .field(Invite::Email, "This person is already in the team.")
                                .form("The invite was not sent."));
                        }

                        view.update(cx, |view: &mut ServerErrors, cx| {
                            view.sent = true;
                            cx.notify();
                        })
                        .ok();

                        Ok(())
                    })
                })
        });

        ServerErrors {
            form,
            email,
            sent: false,
        }
    })
    .into()
}

impl Render for ServerErrors {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let form = Form::new("invite", &self.form)
            .child(
                InputEmail::new("email", &self.email)
                    .label("Email")
                    .bind(&self.form, Invite::Email),
            )
            .child(div().flex().child(
                FormSubmit::new("invite-submit", &self.form).label("Send invite"),
            ))
            .when(self.sent, |form| form.child(div().child("Invite sent")));

        div().w(px(360.0)).child(form)
    }
}
