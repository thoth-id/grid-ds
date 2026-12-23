use super::{block, column, matrix, row, spaced, still};
use gpui::{
    AnyView, App, AppContext, Axis, Context, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{CheckLayout, Field, InputRadio, InputRadioOption};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "States", view: states },
    super::Tab { label: "Cells", view: cells },
    super::Tab { label: "Options", view: options },
];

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

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["vertical", "horizontal"], &["default", "error", "locked", "disabled"], cx, |state, orientation| {
                let radio = InputRadio::new(("state", state * 2 + orientation))
                    .orientation(if orientation == 0 { Axis::Vertical } else { Axis::Horizontal })
                    .options(billing_options())
                    .locked(state == 2)
                    .disabled(state == 3)
                    .when(state == 2, |radio| radio.value("yearly"));

                Field::new()
                    .when(state == 1, |field| field.error("Something is wrong."))
                    .child(radio)
                    .into_any_element()
            })
        },
        cx,
    )
}

fn cells(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["empty", "chosen"], &["default", "locked", "disabled", "error"], cx, |state, column| {
                let radio = InputRadio::new(("cells", state * 2 + column))
                    .label("Billing")
                    .layout(CheckLayout::Cells)
                    .min_width(px(120.0))
                    .options([
                        InputRadioOption::new("monthly", "Monthly"),
                        InputRadioOption::new("yearly", "Yearly"),
                    ])
                    .locked(state == 1)
                    .disabled(state == 2)
                    .when(column == 1, |radio| radio.value("monthly"));
                let field = Field::new()
                    .label("Billing")
                    .when(state == 3, |field| field.error("Choose a plan."));

                field.child(spaced(radio)).into_any_element()
            })
        },
        cx,
    )
}

fn options(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let radio = |id: &'static str, label: &'static str, width: f32| {
                InputRadio::new(id)
                    .label(label)
                    .layout(CheckLayout::Cells)
                    .min_width(px(width))
            };

            row()
                .items_start()
                .child(block(
                    "Descriptions",
                    Field::new().label("Plan").child(spaced(
                        radio("plan", "Plan", 160.0)
                            .options([
                                InputRadioOption::new("free", "Free").description("1 project"),
                                InputRadioOption::new("pro", "Pro").description("10 projects"),
                                InputRadioOption::new("team", "Team").description("Unlimited"),
                            ])
                            .value("pro"),
                    )),
                    cx,
                ))
                .child(block(
                    "Disabled option",
                    Field::new().label("Notify me by").child(spaced(
                        radio("notify", "Notify me by", 120.0)
                            .options([
                                InputRadioOption::new("email", "Email"),
                                InputRadioOption::new("sms", "SMS"),
                                InputRadioOption::new("push", "Push").disabled(true),
                            ])
                            .value("email"),
                    )),
                    cx,
                ))
                .child(block(
                    "Many options",
                    Field::new().label("Day").child(spaced(
                        radio("day", "Day", 100.0)
                            .options([
                                InputRadioOption::new("mon", "Mon"),
                                InputRadioOption::new("tue", "Tue"),
                                InputRadioOption::new("wed", "Wed"),
                                InputRadioOption::new("thu", "Thu"),
                                InputRadioOption::new("fri", "Fri"),
                            ])
                            .value("mon"),
                    )),
                    cx,
                ))
        },
        cx,
    )
}
