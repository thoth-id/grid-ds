use super::{block, column, matrix, row, spaced, still};
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{
    CheckLayout, Field, InputCheckbox, InputCheckboxOption, InputSwitch,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "States", view: states },
    super::Tab { label: "Cells", view: cells },
    super::Tab { label: "Options", view: options },
];

fn states(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(
                &["unchecked", "checked", "indeterminate"],
                &["default", "locked", "disabled", "error"],
                cx,
                |row, col| {
                    let checkbox = InputCheckbox::new(("state", row * 3 + col))
                        .label("Option")
                        .checked(col == 1)
                        .indeterminate(col == 2);

                    match row {
                        1 => checkbox.locked(true).into_any_element(),
                        2 => checkbox.disabled(true).into_any_element(),
                        3 => Field::new().error("Required.").child(checkbox).into_any_element(),
                        _ => checkbox.into_any_element(),
                    }
                },
            )
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        weekly: true,
        archived: false,
        terms: false,
        invoices: true,
        receipts: false,
        notifications: true,
        dark: false,
        notify: vec!["email".into()],
        extras: vec!["backups".into()],
    })
    .into()
}

struct Page {
    weekly: bool,
    archived: bool,
    terms: bool,
    invoices: bool,
    receipts: bool,
    notifications: bool,
    dark: bool,
    notify: Vec<SharedString>,
    extras: Vec<SharedString>,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let (notify, extras) = (page.clone(), page.clone());
        let set = move |apply: fn(&mut Page, bool)| {
            let page = page.clone();

            move |checked: bool, _: &mut Window, cx: &mut App| {
                page.update(cx, |page, cx| {
                    apply(page, checked);
                    cx.notify();
                })
            }
        };
        let all = self.invoices && self.receipts;
        let some = self.invoices || self.receipts;

        column()
            .gap(px(16.0))
            .child(
                row()
                    .gap(px(32.0))
                    .items_start()
                    .child(
                        InputCheckbox::new("weekly")
                            .label("Email me a weekly summary")
                            .checked(self.weekly)
                            .on_checked_change(set(|page, checked| page.weekly = checked)),
                    )
                    .child(
                        InputCheckbox::new("archived")
                            .label("Include archived")
                            .checked(self.archived)
                            .on_checked_change(set(|page, checked| page.archived = checked)),
                    )
                    .child(
                        InputCheckbox::new("locked")
                            .label("Locked")
                            .checked(true)
                            .locked(true),
                    )
                    .child(
                        InputCheckbox::new("disabled")
                            .label("Disabled")
                            .checked(true)
                            .disabled(true),
                    )
                    .child(
                        Field::new().error("You must accept to continue.").child(
                            InputCheckbox::new("terms")
                                .label("Accept the terms")
                                .checked(self.terms)
                                .on_checked_change(set(|page, checked| page.terms = checked)),
                        ),
                    ),
            )
            .child(
                div()
                    .flex()
                    .flex_col()
                    .gap(px(12.0))
                    .child(
                        InputCheckbox::new("all")
                            .label("Select all")
                            .checked(all)
                            .indeterminate(some && !all)
                            .on_checked_change(set(|page, checked| {
                                page.invoices = checked;
                                page.receipts = checked;
                            })),
                    )
                    .child(
                        InputCheckbox::new("invoices")
                            .label("Invoices")
                            .checked(self.invoices)
                            .on_checked_change(set(|page, checked| page.invoices = checked)),
                    )
                    .child(
                        InputCheckbox::new("receipts")
                            .label("Receipts")
                            .checked(self.receipts)
                            .on_checked_change(set(|page, checked| page.receipts = checked)),
                    ),
            )
            .child(
                row()
                    .gap(px(48.0))
                    .items_start()
                    .child(
                        Field::new().label("Notify me by").child(div().mt(px(2.0)).child(
                            InputCheckbox::new("notify")
                                .label("Notify me by")
                                .options([
                                    InputCheckboxOption::new("email", "Email")
                                        .description("Receipts and summaries"),
                                    InputCheckboxOption::new("sms", "SMS"),
                                    InputCheckboxOption::new("push", "Push").disabled(true),
                                ])
                                .value(self.notify.clone())
                                .on_value_change(move |value, _, cx| {
                                    notify.update(cx, |page, cx| {
                                        page.notify = value.to_vec();
                                        cx.notify();
                                    })
                                }),
                        )),
                    )
                    .child(
                        Field::new()
                            .label("Current add-ons")
                            .hint("Change them in billing.")
                            .child(div().mt(px(2.0)).child(
                                InputCheckbox::new("locked-extras")
                                    .label("Current add-ons")
                                    .locked(true)
                                    .options([
                                        InputCheckboxOption::new("backups", "Backups"),
                                        InputCheckboxOption::new("audit", "Audit log"),
                                    ])
                                    .value(["backups"]),
                            )),
                    ),
            )
            .child(
                Field::new().label("Extras").child(div().mt(px(2.0)).child(
                    InputCheckbox::new("extras")
                        .label("Extras")
                        .layout(CheckLayout::Cells)
                        .min_width(px(160.0))
                        .options([
                            InputCheckboxOption::new("backups", "Backups")
                                .description("Daily, kept 30 days"),
                            InputCheckboxOption::new("sso", "Single sign-on")
                                .description("SAML and OIDC"),
                            InputCheckboxOption::new("audit", "Audit log")
                                .description("Not on this plan")
                                .disabled(true),
                        ])
                        .value(self.extras.clone())
                        .on_value_change(move |value, _, cx| {
                            extras.update(cx, |page, cx| {
                                page.extras = value.to_vec();
                                cx.notify();
                            })
                        }),
                )),
            )
            .child(
                row()
                    .gap(px(32.0))
                    .items_start()
                    .child(
                        InputSwitch::new("notifications")
                            .label("Notifications")
                            .checked(self.notifications)
                            .on_checked_change(set(|page, checked| page.notifications = checked)),
                    )
                    .child(
                        InputSwitch::new("dark")
                            .label("Dark mode")
                            .checked(self.dark)
                            .on_checked_change(set(|page, checked| page.dark = checked)),
                    )
                    .child(
                        InputSwitch::new("managed")
                            .label("Managed by admin")
                            .checked(true)
                            .locked(true),
                    )
                    .child(
                        InputSwitch::new("beta")
                            .label("Beta features")
                            .disabled(true),
                    ),
            )
    }
}

fn cells(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["empty", "checked"], &["default", "locked", "disabled", "error"], cx, |state, column| {
                let group = InputCheckbox::new(("cells", state * 2 + column))
                    .label("Billing")
                    .layout(CheckLayout::Cells)
                    .min_width(px(120.0))
                    .options([
                        InputCheckboxOption::new("monthly", "Monthly"),
                        InputCheckboxOption::new("yearly", "Yearly"),
                    ])
                    .locked(state == 1)
                    .disabled(state == 2)
                    .when(column == 1, |group| group.value(["monthly"]));
                let field = Field::new()
                    .label("Billing")
                    .when(state == 3, |field| field.error("Choose a plan."));

                field.child(spaced(group)).into_any_element()
            })
        },
        cx,
    )
}

fn options(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let group = |id: &'static str, label: &'static str, width: f32| {
                InputCheckbox::new(id)
                    .label(label)
                    .layout(CheckLayout::Cells)
                    .min_width(px(width))
            };

            row()
                .items_start()
                .child(block(
                    "Descriptions",
                    Field::new().label("Extras").child(spaced(
                        group("extras", "Extras", 160.0)
                            .options([
                                InputCheckboxOption::new("backups", "Backups")
                                    .description("Daily, kept 30 days"),
                                InputCheckboxOption::new("sso", "Single sign-on")
                                    .description("SAML and OIDC"),
                                InputCheckboxOption::new("audit", "Audit log")
                                    .description("Kept 1 year"),
                            ])
                            .value(["backups"]),
                    )),
                    cx,
                ))
                .child(block(
                    "Disabled option",
                    Field::new().label("Notify me by").child(spaced(
                        group("notify", "Notify me by", 120.0)
                            .options([
                                InputCheckboxOption::new("email", "Email"),
                                InputCheckboxOption::new("sms", "SMS"),
                                InputCheckboxOption::new("push", "Push").disabled(true),
                            ])
                            .value(["email"]),
                    )),
                    cx,
                ))
                .child(block(
                    "Many options",
                    Field::new().label("Days").child(spaced(
                        group("days", "Days", 100.0)
                            .options([
                                InputCheckboxOption::new("mon", "Mon"),
                                InputCheckboxOption::new("tue", "Tue"),
                                InputCheckboxOption::new("wed", "Wed"),
                                InputCheckboxOption::new("thu", "Thu"),
                                InputCheckboxOption::new("fri", "Fri"),
                            ])
                            .value(["mon", "wed"]),
                    )),
                    cx,
                ))
        },
        cx,
    )
}
