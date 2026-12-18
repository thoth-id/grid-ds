use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, Window, div, prelude::*, px,
};
use grid_gpui::{
    Alert, AlertContent, AlertTitle, Bind, Button, ButtonVariant, FieldError, FieldValue, Form,
    FormField, FormReset, FormState, FormSubmit, Input, InputCheckbox, InputEmail, InputMask,
    InputOption, InputSelect, InputState, InputTel, Language, MaskDefinition, Rule, Strings,
    SubmitError, Tone, tokens,
};
use std::cell::Cell;
use std::rc::Rc;
use std::time::Duration;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
enum Field {
    Name,
    Email,
    Cep,
    City,
    Phone(u32),
    PhoneKind(u32),
    Terms,
}

struct Phone {
    id: u32,
    number: Entity<InputState>,
}

struct Page {
    form: Entity<FormState<Field>>,
    name: Entity<InputState>,
    email: Entity<InputState>,
    cep: Entity<InputState>,
    city: Entity<InputState>,
    phones: Vec<Phone>,
    next_phone: u32,
    done: bool,
}

pub fn view(window: &mut Window, cx: &mut App) -> AnyView {
    Strings::new(Language::En).apply(cx);

    cx.new(|cx| Page::new(window, cx)).into()
}

fn line(window: &mut Window, cx: &mut Context<Page>) -> Entity<InputState> {
    cx.new(|cx| InputState::new(window, cx))
}

fn phone_field(id: u32, number: &Entity<InputState>) -> FormField<Field> {
    FormField::text(Field::Phone(id), number)
        .label(format!("Phone {}", id + 1))
        .required(true)
}

impl Page {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        let page = cx.weak_entity();
        let (name, email) = (line(window, cx), line(window, cx));
        let (cep, city) = (line(window, cx), line(window, cx));
        let first = Phone {
            id: 0,
            number: line(window, cx),
        };
        let attempts = Rc::new(Cell::new(0));
        let form = cx.new(|cx| {
            FormState::new()
                .field(
                    FormField::text(Field::Name, &name)
                        .label("Full name")
                        .required(true)
                        .min_length(3),
                    window,
                    cx,
                )
                .field(
                    FormField::text(Field::Email, &email)
                        .label("Email")
                        .required(true)
                        .email(true),
                    window,
                    cx,
                )
                .field(FormField::text(Field::Cep, &cep).label("Postal code").mask(&MaskDefinition::cep()), window, cx)
                .field(FormField::text(Field::City, &city).label("City").required(true), window, cx)
                .field(FormField::value(Field::PhoneKind(0), "mobile"), window, cx)
                .field(phone_field(0, &first.number), window, cx)
                .field(
                    FormField::value(Field::Terms, false)
                        .label("Terms of use")
                        .required(true)
                        .message(Rule::Required, "Accept the terms to continue"),
                    window,
                    cx,
                )
                .on_submit(move |_, _, cx| {
                    let page = page.clone();
                    let attempt = attempts.get();

                    attempts.set(attempt + 1);
                    cx.spawn(async move |cx| {
                        cx.background_executor().timer(Duration::from_millis(600)).await;

                        if attempt == 0 {
                            return Err(SubmitError::new().field(
                                Field::Email,
                                "This email is already in use. Sign in or use another.",
                            ));
                        }

                        page.update(cx, |page, cx| {
                            page.done = true;
                            cx.notify();
                        })
                        .ok();

                        Ok(())
                    })
                })
        });

        Self {
            form,
            name,
            email,
            cep,
            city,
            phones: vec![first],
            next_phone: 1,
            done: false,
        }
    }

    fn add_phone(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let id = self.next_phone;
        let number = line(window, cx);

        self.next_phone += 1;
        self.form.update(cx, |form, cx| {
            form.add_field_before(Field::Terms, FormField::value(Field::PhoneKind(id), "mobile"), window, cx);
            form.add_field_before(Field::Terms, phone_field(id, &number), window, cx);
        });
        self.phones.push(Phone { id, number });
        cx.notify();
    }

    fn remove_phone(&mut self, id: u32, cx: &mut Context<Self>) {
        self.form.update(cx, |form, cx| {
            form.remove_field(Field::Phone(id), cx);
            form.remove_field(Field::PhoneKind(id), cx);
        });
        self.phones.retain(|phone| phone.id != id);
        cx.notify();
    }
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        if self.done {
            return div().max_w(px(440.0)).child(
                Alert::new()
                    .tone(Tone::Success)
                    .child(AlertTitle::new("Account created"))
                    .child(AlertContent::new("We sent you a confirmation email.")),
            );
        }

        let page = cx.entity();
        let form = self.form.clone();
        let kinds = self.form.clone();
        let terms = self.form.clone();
        let checked = self.form.read(cx).value(Field::Terms, cx) == Some(FieldValue::Bool(true));
        let terms_error = self.form.read(cx).error(Field::Terms, cx).is_some();
        let phones = self.phones.iter().map(|phone| {
            let id = phone.id;
            let kind = form
                .read(cx)
                .value(Field::PhoneKind(id), cx)
                .map(|value| value.to_text())
                .unwrap_or_default();
            let kinds = kinds.clone();
            let page = page.clone();

            div()
                .flex()
                .items_end()
                .gap(tokens::SPACE_3)
                .child(
                    div().w(px(120.0)).child(
                        InputSelect::new(
                            ("kind", id),
                            [InputOption::new("mobile", "Mobile"), InputOption::new("landline", "Landline")],
                        )
                        .label("Type")
                        .value(Some(kind))
                        .on_value_change(move |value, window, cx| {
                            let value = value.clone();

                            kinds.update(cx, |form, cx| {
                                form.set_value(Field::PhoneKind(id), value, window, cx);
                            });
                        }),
                    ),
                )
                .child(
                    div().flex_1().child(
                        InputTel::new(("phone", id), &phone.number)
                            .label(format!("Phone {}", id + 1))
                            .bind(&form, Field::Phone(id)),
                    ),
                )
                .child(
                    Button::new(("remove", id), "Remove")
                        .variant(ButtonVariant::Ghost)
                        .on_click(move |_, _, cx| page.update(cx, |page, cx| page.remove_phone(id, cx))),
                )
        });

        div().max_w(px(440.0)).child(
            Form::new("signup", &self.form)
                .child(Input::new("name", &self.name).label("Full name").bind(&self.form, Field::Name))
                .child(
                    InputEmail::new("email", &self.email)
                        .label("Email")
                        .hint("Used to sign in.")
                        .bind(&self.form, Field::Email),
                )
                .child(
                    InputMask::new("cep", &self.cep, MaskDefinition::cep())
                        .label("Postal code")
                        .bind(&self.form, Field::Cep),
                )
                .child(Input::new("city", &self.city).label("City").bind(&self.form, Field::City))
                .children(phones)
                .child(
                    Button::new("add-phone", "Add phone")
                        .block(true)
                        .on_click(move |_, window, cx| {
                            page.update(cx, |page, cx| page.add_phone(window, cx));
                        }),
                )
                .child(
                    div()
                        .flex()
                        .flex_col()
                        .child(
                            InputCheckbox::new("terms")
                                .label("I have read and accept the terms of use")
                                .checked(checked)
                                .on_checked_change(move |value, window, cx| {
                                    terms.update(cx, |form, cx| {
                                        form.set_value(Field::Terms, value, window, cx);
                                    });
                                }),
                        )
                        .child(
                            div()
                                .when(terms_error, |error| error.mt(px(6.0)))
                                .child(FieldError::new(&self.form, Field::Terms)),
                        ),
                )
                .child(
                    div()
                        .flex()
                        .gap(tokens::SPACE_3)
                        .child(FormSubmit::new("submit", &self.form).label("Create account"))
                        .child(FormReset::new("reset", &self.form).label("Clear")),
                ),
        )
    }
}
