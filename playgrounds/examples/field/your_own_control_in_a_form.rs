use gpui::{
    AnyView, App, AppContext, Context, Entity, IntoElement, Render, SharedString, Window, div,
    prelude::*,
};
use grid_gpui::{
    Field, Form, FormField, FormState, FormSubmit, Rule, ToggleGroup, ToggleGroupItem,
};

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
enum Ticket {
    Priority,
}

struct YourOwnControlInAForm {
    form: Entity<FormState<Ticket>>,
}

pub fn example(window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| {
        let form = cx.new(|cx| {
            FormState::new().field(
                FormField::value(Ticket::Priority, "")
                    .label("Priority")
                    .required(true)
                    .message(Rule::Required, "Pick a priority."),
                window,
                cx,
            )
        });

        YourOwnControlInAForm { form }
    })
    .into()
}

impl Render for YourOwnControlInAForm {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let state = self.form.read(cx);
        let error = state.error(Ticket::Priority, cx);
        let value = state
            .value(Ticket::Priority, cx)
            .map(|value| value.to_text())
            .filter(|value| !value.is_empty());
        let form = self.form.clone();
        let toggles = ToggleGroup::new("priority")
            .label("Priority")
            .multiple(false)
            .items([
                ToggleGroupItem::new("low", "Low"),
                ToggleGroupItem::new("medium", "Medium"),
                ToggleGroupItem::new("high", "High"),
            ])
            .value(value)
            .on_value_change(move |values: &[SharedString], window, cx| {
                let value = values.first().cloned().unwrap_or_default();

                form.update(cx, |form, cx| {
                    form.set_value(Ticket::Priority, value, window, cx);
                });
            });
        let mut field = Field::new().label("Priority").child(div().child(toggles));

        if let Some(error) = error {
            field = field.error(error);
        }

        Form::new("ticket", &self.form).child(field).child(
            div()
                .flex()
                .child(FormSubmit::new("ticket-submit", &self.form).label("Open ticket")),
        )
    }
}
