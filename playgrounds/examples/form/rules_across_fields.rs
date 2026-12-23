use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{Bind, Form, FormField, FormState, FormSubmit, InputPassword, InputState};

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
enum Account {
    Password,
    Confirm,
}

struct RulesAcrossFields {
    form: Entity<FormState<Account>>,
    password: Entity<InputState>,
    confirm: Entity<InputState>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| {
        let password = cx.new(|cx| InputState::new(window, cx));
        let confirm = cx.new(|cx| InputState::new(window, cx));
        let form = cx.new(|cx| {
            FormState::new()
                .field(
                    FormField::text(Account::Password, &password)
                        .label("New password")
                        .required(true)
                        .min_length(8),
                    window,
                    cx,
                )
                .field(
                    FormField::text(Account::Confirm, &confirm)
                        .label("Repeat the password")
                        .required(true),
                    window,
                    cx,
                )
                .validate(|values| {
                    if values.text(Account::Confirm) == values.text(Account::Password) {
                        Vec::new()
                    } else {
                        vec![(Account::Confirm, "The passwords differ.".into())]
                    }
                })
        });

        RulesAcrossFields {
            form,
            password,
            confirm,
        }
    })
    .into()
}

impl Render for RulesAcrossFields {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        let form = Form::new("account", &self.form)
            .child(
                InputPassword::new("password", &self.password)
                    .label("New password")
                    .bind(&self.form, Account::Password),
            )
            .child(
                InputPassword::new("confirm", &self.confirm)
                    .label("Repeat the password")
                    .bind(&self.form, Account::Confirm),
            )
            .child(div().flex().child(
                FormSubmit::new("account-submit", &self.form).label("Save password"),
            ));

        div().w(px(360.0)).child(form)
    }
}
