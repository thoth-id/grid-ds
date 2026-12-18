use super::row;
use gpui::{
    AnyView, App, AppContext, Axis, Context, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{Field, InputRadio, InputRadioOption};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        billing: "monthly".into(),
        cycle: "yearly".into(),
        contact: None,
    })
    .into()
}

struct Page {
    billing: SharedString,
    cycle: SharedString,
    contact: Option<SharedString>,
}

fn billing_options() -> [InputRadioOption; 3] {
    [
        InputRadioOption::new("monthly", "Monthly"),
        InputRadioOption::new("yearly", "Yearly"),
        InputRadioOption::new("custom", "Custom").disabled(true),
    ]
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let cycle = page.clone();
        let contact = page.clone();

        row().gap(px(48.0)).items_start().child(
            Field::new().label("Billing").child(
                InputRadio::new("billing")
                    .label("Billing")
                    .options(billing_options())
                    .value(self.billing.clone())
                    .on_value_change(move |value, _, cx| {
                        page.update(cx, |page, cx| {
                            page.billing = value.clone();
                            cx.notify();
                        })
                    }),
            ),
        )
        .child(
            div()
                .flex()
                .flex_col()
                .gap(px(16.0))
                .child(
                    Field::new().label("Cycle").child(
                        InputRadio::new("cycle")
                            .label("Cycle")
                            .orientation(Axis::Horizontal)
                            .options(billing_options())
                            .value(self.cycle.clone())
                            .on_value_change(move |value, _, cx| {
                                cycle.update(cx, |page, cx| {
                                    page.cycle = value.clone();
                                    cx.notify();
                                })
                            }),
                    ),
                )
                .child(
                    Field::new()
                        .label("Locked cycle")
                        .hint("Set by your contract.")
                        .child(
                            InputRadio::new("locked")
                                .label("Locked cycle")
                                .orientation(Axis::Horizontal)
                                .options(billing_options())
                                .value("yearly")
                                .locked(true),
                        ),
                )
                .child(
                    Field::new()
                        .label("Contact by")
                        .error("Pick one option.")
                        .child(
                            InputRadio::new("contact")
                                .label("Contact by")
                                .orientation(Axis::Horizontal)
                                .options([
                                    InputRadioOption::new("email", "Email"),
                                    InputRadioOption::new("phone", "Phone"),
                                ])
                                .when_some(self.contact.clone(), |radio, value| radio.value(value))
                                .on_value_change(move |value, _, cx| {
                                    contact.update(cx, |page, cx| {
                                        page.contact = Some(value.clone());
                                        cx.notify();
                                    })
                                }),
                        ),
                ),
        )
    }
}
