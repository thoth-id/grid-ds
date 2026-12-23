use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Task, Window, div,
    prelude::*, px,
};
use grid_gpui::{
    Bind, Form, FormField, FormReset, FormState, FormSubmit, Input, InputEmail, InputState, tokens,
};

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
enum Signup {
    Name,
    Email,
    Company,
}

struct ValidateAndSubmit {
    form: Entity<FormState<Signup>>,
    name: Entity<InputState>,
    email: Entity<InputState>,
    company: Entity<InputState>,
    sent: Option<SharedString>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| {
        let name = cx.new(|cx| InputState::new(window, cx));
        let email = cx.new(|cx| InputState::new(window, cx));
        let company = cx.new(|cx| InputState::new(window, cx));
        let view = cx.weak_entity();
        let form = cx.new(|cx| {
            FormState::new()
                .field(
                    FormField::text(Signup::Name, &name)
                        .label("Full name")
                        .required(true)
                        .min_length(3),
                    window,
                    cx,
                )
                .field(
                    FormField::text(Signup::Email, &email)
                        .label("Email")
                        .required(true)
                        .email(true),
                    window,
                    cx,
                )
                .field(
                    FormField::text(Signup::Company, &company)
                        .label("Company")
                        .required(true),
                    window,
                    cx,
                )
                .on_submit(move |values, _, cx| {
                    let sent = format!(
                        "{}, {}",
                        values.text(Signup::Name),
                        values.text(Signup::Company)
                    );

                    view.update(cx, |view: &mut ValidateAndSubmit, cx| {
                        view.sent = Some(sent.into());
                        cx.notify();
                    })
                    .ok();

                    Task::ready(Ok(()))
                })
        });

        ValidateAndSubmit {
            form,
            name,
            email,
            company,
            sent: None,
        }
    })
    .into()
}

impl Render for ValidateAndSubmit {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let form = Form::new("signup", &self.form)
            .child(
                Input::new("name", &self.name)
                    .label("Full name")
                    .bind(&self.form, Signup::Name),
            )
            .child(
                InputEmail::new("email", &self.email)
                    .label("Email")
                    .bind(&self.form, Signup::Email),
            )
            .child(
                Input::new("company", &self.company)
                    .label("Company")
                    .bind(&self.form, Signup::Company),
            )
            .child(
                div()
                    .flex()
                    .gap(tokens::SPACE_3)
                    .child(FormSubmit::new("signup-submit", &self.form).label("Sign up"))
                    .child(FormReset::new("signup-reset", &self.form).label("Clear")),
            )
            .when_some(self.sent.clone(), |form, sent| {
                form.child(div().child(format!("Sent: {sent}")))
            });

        div().w(px(360.0)).child(form)
    }
}
