use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Task, Window, div,
    prelude::*, px,
};
use grid_gpui::{
    Bind, Button, ButtonVariant, Form, FormField, FormState, FormSubmit, InputState, InputTel,
    tokens,
};

/// A list is one key per item, with an id that stays when another item is removed.
#[derive(Clone, Copy, Debug, Eq, PartialEq)]
enum Contact {
    Phone(usize),
}

struct ADynamicList {
    form: Entity<FormState<Contact>>,
    phones: Vec<(usize, Entity<InputState>)>,
    next_id: usize,
    saved: Option<SharedString>,
}

fn phone_field(id: usize, number: &Entity<InputState>) -> FormField<Contact> {
    FormField::text(Contact::Phone(id), number)
        .label("Phone")
        .required(true)
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| {
        let number = cx.new(|cx| InputState::new(window, cx));
        let view = cx.weak_entity();
        let form = cx.new(|cx| {
            FormState::new()
                .field(phone_field(0, &number), window, cx)
                .on_submit(move |values, _, cx| {
                    let numbers: Vec<_> = values
                        .iter()
                        .map(|(_, value)| value.to_text().to_string())
                        .collect();

                    view.update(cx, |view: &mut ADynamicList, cx| {
                        view.saved = Some(numbers.join(", ").into());
                        cx.notify();
                    })
                    .ok();

                    Task::ready(Ok(()))
                })
        });

        ADynamicList {
            form,
            phones: vec![(0, number)],
            next_id: 1,
            saved: None,
        }
    })
    .into()
}

impl ADynamicList {
    fn add(&mut self, window: &mut Window, cx: &mut Context<Self>) {
        let id = self.next_id;
        let number = cx.new(|cx| InputState::new(window, cx));

        self.next_id += 1;
        self.form.update(cx, |form, cx| {
            form.add_field(phone_field(id, &number), window, cx);
        });
        self.phones.push((id, number));
        cx.notify();
    }

    fn remove(&mut self, id: usize, cx: &mut Context<Self>) {
        self.form.update(cx, |form, cx| {
            form.remove_field(Contact::Phone(id), cx);
        });
        self.phones.retain(|(phone, _)| *phone != id);
        cx.notify();
    }
}

impl Render for ADynamicList {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let rows = self.phones.iter().map(|(id, number)| {
            let id = *id;
            let input = InputTel::new(("number", id), number)
                .label("Phone")
                .required(true)
                .bind(&self.form, Contact::Phone(id));

            div()
                .flex()
                .items_end()
                .gap(tokens::SPACE_3)
                .child(div().flex_1().min_w_0().child(input))
                .child(
                    Button::new(("remove", id), "Remove")
                        .variant(ButtonVariant::Ghost)
                        .on_click(cx.listener(move |view, _, _, cx| view.remove(id, cx))),
                )
        });
        let form = Form::new("contact", &self.form)
            .children(rows)
            .child(
                div().flex().child(
                    Button::new("add", "Add phone")
                        .on_click(cx.listener(|view, _, window, cx| view.add(window, cx))),
                ),
            )
            .child(div().flex().child(FormSubmit::new("contact-submit", &self.form).label("Save")))
            .when_some(self.saved.clone(), |form, saved| {
                form.child(div().child(format!("Saved: {saved}")))
            });

        div().w(px(360.0)).child(form)
    }
}
