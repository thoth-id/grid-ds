use super::{column, row};
use gpui::{
    AnyView, App, AppContext, Axis, Context, Div, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{CheckLayout, Field, InputRadio, InputRadioOption};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        billing: "monthly".into(),
        cycle: "yearly".into(),
        contact: None,
        plan: "pro".into(),
        delivery: None,
    })
    .into()
}

struct Page {
    billing: SharedString,
    cycle: SharedString,
    contact: Option<SharedString>,
    plan: SharedString,
    delivery: Option<SharedString>,
}

fn billing_options() -> [InputRadioOption; 3] {
    [
        InputRadioOption::new("monthly", "Monthly"),
        InputRadioOption::new("yearly", "Yearly").description("2 months free"),
        InputRadioOption::new("custom", "Custom").disabled(true),
    ]
}

/// The legend of the React group sits 8px above the options and the field label 6px, so the
/// options get the 2px that are left.
fn spaced(group: impl IntoElement) -> Div {
    div().mt(px(2.0)).child(group)
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let cycle = page.clone();
        let contact = page.clone();
        let (plan, delivery) = (page.clone(), page.clone());
        let plans = [
            InputRadioOption::new("free", "Free").description("1 project"),
            InputRadioOption::new("pro", "Pro").description("10 projects"),
            InputRadioOption::new("team", "Team").description("Unlimited"),
        ];

        column().gap(px(24.0)).child(row().gap(px(48.0)).items_start().child(
            Field::new().label("Billing").child(spaced(InputRadio::new("billing")
                    .label("Billing")
                    .options(billing_options())
                    .value(self.billing.clone())
                    .on_value_change(move |value, _, cx| {
                        page.update(cx, |page, cx| {
                            page.billing = value.clone();
                            cx.notify();
                        })
                    }),)),
        )
        .child(
            div()
                .flex()
                .flex_col()
                .gap(px(16.0))
                .child(
                    Field::new().label("Cycle").child(spaced(InputRadio::new("cycle")
                            .label("Cycle")
                            .orientation(Axis::Horizontal)
                            .options(billing_options())
                            .value(self.cycle.clone())
                            .on_value_change(move |value, _, cx| {
                                cycle.update(cx, |page, cx| {
                                    page.cycle = value.clone();
                                    cx.notify();
                                })
                            }),)),
                )
                .child(
                    Field::new()
                        .label("Locked cycle")
                        .hint("Set by your contract.")
                        .child(spaced(InputRadio::new("locked")
                                .label("Locked cycle")
                                .orientation(Axis::Horizontal)
                                .options(billing_options())
                                .value("yearly")
                                .locked(true),)),
                )
                .child(
                    Field::new()
                        .label("Contact by")
                        .error("Pick one option.")
                        .child(spaced(InputRadio::new("contact")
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
                                }),)),
                ),
        ))
            .child(
                Field::new().label("Plan").child(spaced(
                    InputRadio::new("plan")
                        .label("Plan")
                        .layout(CheckLayout::Cells)
                        .min_width(px(160.0))
                        .options(plans.clone())
                        .value(self.plan.clone())
                        .on_value_change(move |value, _, cx| {
                            plan.update(cx, |page, cx| {
                                page.plan = value.clone();
                                cx.notify();
                            })
                        }),
                )),
            )
            .child(
                row()
                    .gap(px(48.0))
                    .items_start()
                    .child(
                        Field::new()
                            .label("Current plan")
                            .hint("Change it in billing.")
                            .child(spaced(
                                InputRadio::new("locked-plan")
                                    .label("Current plan")
                                    .layout(CheckLayout::Cells)
                                    .min_width(px(120.0))
                                    .locked(true)
                                    .options(plans.clone())
                                    .value("team"),
                            )),
                    )
                    .child(
                        Field::new()
                            .label("Delivery")
                            .error("Choose a delivery method.")
                            .child(spaced(
                                InputRadio::new("delivery")
                                    .label("Delivery")
                                    .layout(CheckLayout::Cells)
                                    .min_width(px(120.0))
                                    .options([
                                        InputRadioOption::new("std", "Standard")
                                            .description("5 days"),
                                        InputRadioOption::new("fast", "Express")
                                            .description("1 day"),
                                    ])
                                    .when_some(self.delivery.clone(), |radio, value| {
                                        radio.value(value)
                                    })
                                    .on_value_change(move |value, _, cx| {
                                        delivery.update(cx, |page, cx| {
                                            page.delivery = Some(value.clone());
                                            cx.notify();
                                        })
                                    }),
                            )),
                    ),
            )
    }
}
