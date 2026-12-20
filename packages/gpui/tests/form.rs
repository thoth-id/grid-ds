use gpui::{
    AppContext, Context, Entity, IntoElement, KeyDownEvent, KeyUpEvent, Keystroke, Render,
    SharedString, TestAppContext, VisualTestContext, Window, div, prelude::*,
};
use grid_gpui::{
    Appearance, Bind, Density, FieldError, FieldValue, Form, FormField, FormState, FormSubmit,
    FormValues, Input, InputEmail, InputNumber, InputPassword, InputState, Rule, SubmitError,
    Theme,
};
use std::cell::{Cell, RefCell};
use std::rc::Rc;
use std::time::Duration;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
enum Field {
    Name,
    Email,
    Age,
    Terms,
    Password,
    Confirm,
    Nick,
    Other,
    Missing,
}

type Outcome = Result<(), SubmitError<Field>>;

struct Signup {
    form: Entity<FormState<Field>>,
    name: Entity<InputState>,
    email: Entity<InputState>,
    age: Entity<InputState>,
    password: Entity<InputState>,
    confirm: Entity<InputState>,
    checks: Rc<Cell<usize>>,
    outcome: Rc<RefCell<Outcome>>,
    sent: Rc<RefCell<Vec<FormValues<Field>>>>,
}

fn line(window: &mut Window, cx: &mut Context<Signup>) -> Entity<InputState> {
    cx.new(|cx| InputState::new(window, cx))
}

impl Signup {
    fn new(window: &mut Window, cx: &mut Context<Self>) -> Self {
        let (name, email, age) = (line(window, cx), line(window, cx), line(window, cx));
        let (password, confirm) = (line(window, cx), line(window, cx));
        let checks = Rc::new(Cell::new(0));
        let outcome: Rc<RefCell<Outcome>> = Rc::new(RefCell::new(Ok(())));
        let sent = Rc::new(RefCell::new(Vec::new()));
        let (counted, answer, log) = (checks.clone(), outcome.clone(), sent.clone());
        let form = cx.new(|cx| {
            FormState::new()
                .field(
                    FormField::text(Field::Name, &name)
                        .label("Name")
                        .required(true)
                        .min_length(3),
                    window,
                    cx,
                )
                .field(
                    FormField::text(Field::Email, &email)
                        .label("Email")
                        .required(true)
                        .email(true)
                        .validate_async(move |value, _, cx| {
                            counted.set(counted.get() + 1);

                            cx.spawn(async move |cx| {
                                cx.background_executor()
                                    .timer(Duration::from_millis(200))
                                    .await;

                                (value.to_text() == "taken@acme.com")
                                    .then(|| SharedString::from("Taken"))
                            })
                        }),
                    window,
                    cx,
                )
                .field(
                    FormField::number(Field::Age, &age).label("Age").min(18),
                    window,
                    cx,
                )
                .field(
                    FormField::value(Field::Terms, false)
                        .label("Terms")
                        .required(true)
                        .message(Rule::Required, "Accept the terms"),
                    window,
                    cx,
                )
                .field(
                    FormField::text(Field::Password, &password)
                        .label("Password")
                        .min_length(8),
                    window,
                    cx,
                )
                .field(
                    FormField::text(Field::Confirm, &confirm).label("Confirm"),
                    window,
                    cx,
                )
                .validate(|values| {
                    let different = values.text(Field::Password) != values.text(Field::Confirm);

                    if different {
                        vec![(Field::Confirm, "Passwords do not match".into())]
                    } else {
                        Vec::new()
                    }
                })
                .on_submit(move |values, _, cx| {
                    log.borrow_mut().push(values);

                    let answer = answer.borrow().clone();

                    cx.spawn(async move |cx| {
                        cx.background_executor().timer(Duration::from_secs(1)).await;
                        answer
                    })
                })
        });

        Self {
            form,
            name,
            email,
            age,
            password,
            confirm,
            checks,
            outcome,
            sent,
        }
    }
}

impl Render for Signup {
    fn render(&mut self, _window: &mut Window, _cx: &mut Context<Self>) -> impl IntoElement {
        Form::new("signup", &self.form)
            .child(Input::new("name", &self.name).bind(&self.form, Field::Name))
            .child(InputEmail::new("email", &self.email).bind(&self.form, Field::Email))
            .child(InputNumber::new("age", &self.age).bind(&self.form, Field::Age))
            .child(InputPassword::new("password", &self.password).bind(&self.form, Field::Password))
            .child(InputPassword::new("confirm", &self.confirm).bind(&self.form, Field::Confirm))
            .child(div().child(FieldError::new(&self.form, Field::Terms)))
            .child(FormSubmit::new("submit", &self.form))
    }
}

fn open(cx: &mut TestAppContext) -> (Entity<Signup>, &mut VisualTestContext) {
    cx.update(|cx| {
        grid_gpui::init(Theme::new(Appearance::Light, Density::Default), cx).expect("fonts load");
    });

    let (signup, cx) = cx.add_window_view(Signup::new);

    cx.update(|window, _| window.activate_window());
    cx.run_until_parked();

    (signup, cx)
}

fn pick(
    cx: &mut VisualTestContext,
    signup: &Entity<Signup>,
    field: fn(&Signup) -> &Entity<InputState>,
) -> Entity<InputState> {
    signup.read_with(cx, |signup, _| field(signup).clone())
}

fn form(cx: &mut VisualTestContext, signup: &Entity<Signup>) -> Entity<FormState<Field>> {
    signup.read_with(cx, |signup, _| signup.form.clone())
}

fn focus(cx: &mut VisualTestContext, state: &Entity<InputState>) {
    cx.update(|window, cx| state.update(cx, |state, cx| state.focus(window, cx)));
    cx.update(|window, cx| window.draw(cx).clear(cx));
    cx.run_until_parked();
}

fn type_into(cx: &mut VisualTestContext, state: &Entity<InputState>, text: &str) {
    focus(cx, state);
    cx.simulate_input(text);
}

fn error(
    cx: &mut VisualTestContext,
    form: &Entity<FormState<Field>>,
    key: Field,
) -> Option<String> {
    form.read_with(cx, |form, cx| form.error(key, cx))
        .map(|error| error.to_string())
}

fn submit(cx: &mut VisualTestContext, form: &Entity<FormState<Field>>) {
    cx.update(|window, cx| form.update(cx, |form, cx| form.submit(window, cx)));
    cx.run_until_parked();
}

fn pass(cx: &mut VisualTestContext, millis: u64) {
    cx.executor().advance_clock(Duration::from_millis(millis));
    cx.run_until_parked();
}

fn fill_valid(cx: &mut VisualTestContext, signup: &Entity<Signup>) {
    let (name, email, age) = (
        pick(cx, signup, |s| &s.name),
        pick(cx, signup, |s| &s.email),
        pick(cx, signup, |s| &s.age),
    );
    let form = form(cx, signup);

    type_into(cx, &name, "Ana");
    type_into(cx, &email, "ana@acme.com");
    type_into(cx, &age, "30");
    cx.update(|window, cx| {
        form.update(cx, |form, cx| {
            form.set_value(Field::Terms, true, window, cx)
        })
    });
    pass(cx, 400);
}

#[gpui::test]
fn nothing_shows_while_typing_and_the_error_shows_when_the_field_loses_focus(
    cx: &mut TestAppContext,
) {
    let (signup, cx) = open(cx);
    let (name, email) = (
        pick(cx, &signup, |s| &s.name),
        pick(cx, &signup, |s| &s.email),
    );
    let form = form(cx, &signup);

    type_into(cx, &name, "ab");
    assert_eq!(error(cx, &form, Field::Name), None);

    focus(cx, &email);
    assert_eq!(
        error(cx, &form, Field::Name).as_deref(),
        Some("Enter at least 3 characters")
    );

    type_into(cx, &name, "c");
    assert_eq!(error(cx, &form, Field::Name), None);
}

#[gpui::test]
fn a_blur_without_a_change_shows_nothing(cx: &mut TestAppContext) {
    let (signup, cx) = open(cx);
    let (name, email) = (
        pick(cx, &signup, |s| &s.name),
        pick(cx, &signup, |s| &s.email),
    );
    let form = form(cx, &signup);

    focus(cx, &name);
    focus(cx, &email);

    assert_eq!(error(cx, &form, Field::Name), None);
}

#[gpui::test]
fn submit_shows_every_error_focuses_the_first_and_sends_nothing(cx: &mut TestAppContext) {
    let (signup, cx) = open(cx);
    let name = pick(cx, &signup, |s| &s.name);
    let form = form(cx, &signup);

    submit(cx, &form);

    assert_eq!(
        error(cx, &form, Field::Name).as_deref(),
        Some("This field is required")
    );
    assert_eq!(
        error(cx, &form, Field::Email).as_deref(),
        Some("This field is required")
    );
    assert_eq!(error(cx, &form, Field::Age), None);
    assert_eq!(
        error(cx, &form, Field::Terms).as_deref(),
        Some("Accept the terms")
    );
    assert!(cx.update(|window, cx| name.read(cx).is_focused(window)));
    assert!(signup.read_with(cx, |signup, _| signup.sent.borrow().is_empty()));
    assert!(!form.read_with(cx, |form, _| form.is_submitting()));

    let summary = form.read_with(cx, |form, cx| form.errors(cx));
    let labels: Vec<_> = summary
        .iter()
        .map(|(_, label, _)| label.to_string())
        .collect();

    assert_eq!(labels, ["Name", "Email", "Terms"]);

    type_into(cx, &name, "Ana");

    assert_eq!(error(cx, &form, Field::Name), None);
}

#[gpui::test]
fn a_valid_submit_sends_the_typed_values_and_locks_the_form_while_sending(cx: &mut TestAppContext) {
    let (signup, cx) = open(cx);
    let form = form(cx, &signup);

    fill_valid(cx, &signup);
    submit(cx, &form);
    submit(cx, &form);
    pass(cx, 250);

    assert!(form.read_with(cx, |form, _| form.is_submitting()));
    assert_eq!(
        signup.read_with(cx, |signup, _| signup.sent.borrow().len()),
        1
    );

    pass(cx, 1100);

    assert!(!form.read_with(cx, |form, _| form.is_submitting()));

    let values = signup.read_with(cx, |signup, _| signup.sent.borrow()[0].clone());

    assert_eq!(values.text(Field::Name), "Ana");
    assert_eq!(values.text(Field::Email), "ana@acme.com");
    assert_eq!(values.number(Field::Age), Some(30.0));
    assert!(values.bool(Field::Terms));
}

#[gpui::test]
fn enter_in_a_single_line_field_submits(cx: &mut TestAppContext) {
    let (signup, cx) = open(cx);
    let name = pick(cx, &signup, |s| &s.name);
    let form = form(cx, &signup);

    focus(cx, &name);
    cx.simulate_keystrokes("enter");

    assert_eq!(form.read_with(cx, |form, _| form.submit_count()), 1);
}

#[gpui::test]
fn a_server_error_shows_on_its_field_and_clears_when_it_changes(cx: &mut TestAppContext) {
    let (signup, cx) = open(cx);
    let (email, name) = (
        pick(cx, &signup, |s| &s.email),
        pick(cx, &signup, |s| &s.name),
    );
    let form = form(cx, &signup);

    signup.read_with(cx, |signup, _| {
        *signup.outcome.borrow_mut() = Err(SubmitError::new().field(Field::Email, "In use"));
    });
    fill_valid(cx, &signup);
    submit(cx, &form);
    pass(cx, 1400);

    assert_eq!(error(cx, &form, Field::Email).as_deref(), Some("In use"));
    assert!(cx.update(|window, cx| email.read(cx).is_focused(window)));
    assert_eq!(
        form.read_with(cx, |form, _| form.form_error().cloned()),
        None
    );

    type_into(cx, &email, "x");
    pass(cx, 400);

    assert_eq!(error(cx, &form, Field::Email), None);

    signup.read_with(cx, |signup, _| {
        *signup.outcome.borrow_mut() = Err(SubmitError::new())
    });
    type_into(cx, &name, "a");
    submit(cx, &form);
    pass(cx, 1400);

    assert_eq!(
        form.read_with(cx, |form, _| form
            .form_error()
            .map(|error| error.to_string()))
            .as_deref(),
        Some("Could not send the form. Try again.")
    );
}

#[gpui::test]
fn a_control_the_app_owns_shows_its_error_as_soon_as_it_changes(cx: &mut TestAppContext) {
    let (signup, cx) = open(cx);
    let form = form(cx, &signup);
    let set = |cx: &mut VisualTestContext, checked: bool| {
        cx.update(|window, cx| {
            form.update(cx, |form, cx| {
                form.set_value(Field::Terms, checked, window, cx)
            })
        });
    };

    assert_eq!(error(cx, &form, Field::Terms), None);

    set(cx, true);
    assert_eq!(error(cx, &form, Field::Terms), None);

    set(cx, false);
    assert_eq!(
        error(cx, &form, Field::Terms).as_deref(),
        Some("Accept the terms")
    );
    assert_eq!(
        form.read_with(cx, |form, cx| form.value(Field::Terms, cx)),
        Some(FieldValue::Bool(false))
    );
}

#[gpui::test]
fn a_rule_across_fields_shows_on_the_field_it_names(cx: &mut TestAppContext) {
    let (signup, cx) = open(cx);
    let (password, confirm) = (
        pick(cx, &signup, |s| &s.password),
        pick(cx, &signup, |s| &s.confirm),
    );
    let form = form(cx, &signup);

    type_into(cx, &password, "12345678");
    type_into(cx, &confirm, "1234");
    focus(cx, &password);

    assert_eq!(
        error(cx, &form, Field::Confirm).as_deref(),
        Some("Passwords do not match")
    );

    type_into(cx, &confirm, "5678");

    assert_eq!(error(cx, &form, Field::Confirm), None);
}

#[gpui::test]
fn an_async_check_waits_after_typing_and_only_the_last_answer_counts(cx: &mut TestAppContext) {
    let (signup, cx) = open(cx);
    let (email, name) = (
        pick(cx, &signup, |s| &s.email),
        pick(cx, &signup, |s| &s.name),
    );
    let form = form(cx, &signup);
    let checks = |cx: &mut VisualTestContext| signup.read_with(cx, |signup, _| signup.checks.get());

    type_into(cx, &email, "taken@acme.co");
    pass(cx, 200);
    type_into(cx, &email, "m");
    pass(cx, 200);
    assert_eq!(checks(cx), 0);

    pass(cx, 150);
    assert_eq!(checks(cx), 1);

    type_into(cx, &email, "x");
    focus(cx, &name);
    assert_eq!(checks(cx), 2);
    assert!(form.read_with(cx, |form, cx| form.is_checking(Field::Email, cx)));

    pass(cx, 300);

    assert!(!form.read_with(cx, |form, cx| form.is_checking(Field::Email, cx)));
    assert_eq!(error(cx, &form, Field::Email), None);

    type_into(cx, &email, "");
    cx.update(|window, cx| {
        email.update(cx, |state, cx| {
            state.set_value("taken@acme.com", window, cx)
        })
    });
    cx.update(|window, cx| {
        form.update(cx, |form, cx| {
            form.set_value(Field::Email, "taken@acme.com", window, cx)
        })
    });
    focus(cx, &name);
    pass(cx, 300);

    assert_eq!(error(cx, &form, Field::Email).as_deref(), Some("Taken"));
}

#[gpui::test]
fn reset_returns_every_field_to_its_start_and_forgets_the_errors(cx: &mut TestAppContext) {
    let (signup, cx) = open(cx);
    let name = pick(cx, &signup, |s| &s.name);
    let form = form(cx, &signup);

    type_into(cx, &name, "Ana");
    assert!(form.read_with(cx, |form, cx| form.is_dirty(cx)));

    submit(cx, &form);
    assert!(error(cx, &form, Field::Email).is_some());

    cx.update(|window, cx| form.update(cx, |form, cx| form.reset(window, cx)));

    assert_eq!(name.read_with(cx, |state, _| state.value().to_string()), "");
    assert_eq!(error(cx, &form, Field::Email), None);
    assert_eq!(form.read_with(cx, |form, _| form.submit_count()), 0);
    assert!(!form.read_with(cx, |form, cx| form.is_dirty(cx)));
}

#[gpui::test]
fn reset_makes_the_fields_untouched_again(cx: &mut TestAppContext) {
    let (signup, cx) = open(cx);
    let (name, email) = (
        pick(cx, &signup, |s| &s.name),
        pick(cx, &signup, |s| &s.email),
    );
    let form = form(cx, &signup);

    type_into(cx, &name, "Ana");
    submit(cx, &form);
    assert!(name.read_with(cx, |state, _| state.is_touched()));

    cx.update(|window, cx| form.update(cx, |form, cx| form.reset(window, cx)));

    assert!(!name.read_with(cx, |state, _| state.is_touched()));
    assert!(!email.read_with(cx, |state, _| state.is_touched()));
}

#[gpui::test]
fn a_submit_with_a_failing_async_check_stops_and_focuses_the_field(cx: &mut TestAppContext) {
    let (signup, cx) = open(cx);
    let (email, name) = (
        pick(cx, &signup, |s| &s.email),
        pick(cx, &signup, |s| &s.name),
    );
    let form = form(cx, &signup);

    type_into(cx, &name, "Ana");
    type_into(cx, &email, "taken@acme.com");
    cx.update(|window, cx| {
        form.update(cx, |form, cx| {
            form.set_value(Field::Terms, true, window, cx)
        })
    });
    submit(cx, &form);
    pass(cx, 300);

    assert_eq!(error(cx, &form, Field::Email).as_deref(), Some("Taken"));
    assert!(cx.update(|window, cx| email.read(cx).is_focused(window)));
    assert!(signup.read_with(cx, |signup, _| signup.sent.borrow().is_empty()));
    assert!(!form.read_with(cx, |form, _| form.is_submitting()));
}

fn press(cx: &mut VisualTestContext, key: &'static str) {
    cx.simulate_event(KeyDownEvent {
        keystroke: Keystroke::parse(key).unwrap(),
        is_held: false,
        prefer_character_input: false,
    });
    cx.simulate_event(KeyUpEvent {
        keystroke: Keystroke::parse(key).unwrap(),
    });
    cx.run_until_parked();
}

fn new_field(cx: &mut VisualTestContext) -> Entity<InputState> {
    cx.update(|window, cx| cx.new(|cx| InputState::new(window, cx)))
}

fn labels(cx: &mut VisualTestContext, form: &Entity<FormState<Field>>) -> Vec<String> {
    form.read_with(cx, |form, cx| form.errors(cx))
        .iter()
        .map(|(_, label, _)| label.to_string())
        .collect()
}

#[gpui::test]
fn add_field_before_puts_the_field_in_the_order_of_the_checks(cx: &mut TestAppContext) {
    let (signup, cx) = open(cx);
    let form = form(cx, &signup);
    let (nick, other) = (new_field(cx), new_field(cx));

    cx.update(|window, cx| {
        form.update(cx, |form, cx| {
            form.add_field_before(
                Field::Email,
                FormField::text(Field::Nick, &nick)
                    .label("Nick")
                    .required(true),
                window,
                cx,
            );
            form.add_field_before(
                Field::Missing,
                FormField::text(Field::Other, &other)
                    .label("Other")
                    .required(true),
                window,
                cx,
            );
        });
    });
    submit(cx, &form);

    assert_eq!(
        labels(cx, &form),
        ["Name", "Nick", "Email", "Terms", "Other"]
    );
}

#[gpui::test]
fn add_field_before_keeps_the_values_of_the_fields_around_it(cx: &mut TestAppContext) {
    let (signup, cx) = open(cx);
    let (form, name) = (form(cx, &signup), pick(cx, &signup, |s| &s.name));
    let nick = new_field(cx);

    type_into(cx, &name, "Ana");
    cx.update(|window, cx| {
        form.update(cx, |form, cx| {
            form.add_field_before(Field::Name, FormField::text(Field::Nick, &nick), window, cx);
        });
    });

    let values = form.read_with(cx, |form, cx| form.values(cx));

    assert_eq!(values.text(Field::Name), "Ana");
    assert_eq!(values.text(Field::Nick), "");
}

#[gpui::test]
fn three_errors_make_a_summary_whose_links_focus_the_fields(cx: &mut TestAppContext) {
    let (signup, cx) = open(cx);
    let (form, name, email) = (
        form(cx, &signup),
        pick(cx, &signup, |s| &s.name),
        pick(cx, &signup, |s| &s.email),
    );

    submit(cx, &form);
    assert_eq!(labels(cx, &form), ["Name", "Email", "Terms"]);
    assert!(cx.update(|window, cx| name.read(cx).is_focused(window)));

    cx.update(|window, cx| window.draw(cx).clear(cx));
    cx.update(|window, cx| {
        window.focus_prev(cx);
        window.focus_prev(cx);
    });
    press(cx, "enter");

    assert!(
        cx.update(|window, cx| email.read(cx).is_focused(window)),
        "the second link is Email"
    );
    assert_eq!(form.read_with(cx, |form, _| form.submit_count()), 1);
}

#[gpui::test]
fn two_errors_make_no_summary(cx: &mut TestAppContext) {
    let (signup, cx) = open(cx);
    let (form, name) = (form(cx, &signup), pick(cx, &signup, |s| &s.name));

    cx.update(|window, cx| {
        form.update(cx, |form, cx| {
            form.set_value(Field::Terms, true, window, cx)
        })
    });
    submit(cx, &form);
    assert_eq!(labels(cx, &form), ["Name", "Email"]);
    assert!(cx.update(|window, cx| name.read(cx).is_focused(window)));

    cx.update(|window, cx| window.draw(cx).clear(cx));
    cx.update(|window, cx| window.focus_prev(cx));
    press(cx, "enter");

    assert_eq!(
        form.read_with(cx, |form, _| form.submit_count()),
        2,
        "nothing is before the first field: going back wraps to the submit button"
    );
}
