use super::column;
use gpui::{
    AnyView, App, AppContext, Context, Div, IntoElement, Render, SharedString, Window, div, prelude::*, px,
};
use grid_gpui::{Field, InputChoice, InputChoiceOption};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        plan: vec!["pro".into()],
        notify: vec!["email".into()],
        delivery: Vec::new(),
    })
    .into()
}

struct Page {
    plan: Vec<SharedString>,
    notify: Vec<SharedString>,
    delivery: Vec<SharedString>,
}

/// The legend of the React group sits 8px above the options and the field label 6px, so the
/// options get the 2px that are left.
fn spaced(group: impl IntoElement) -> Div {
    div().mt(px(2.0)).child(group)
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let (plan, notify, delivery) = (page.clone(), page.clone(), page);
        let plans = [
            InputChoiceOption::new("free", "Free").description("1 project"),
            InputChoiceOption::new("pro", "Pro").description("10 projects"),
            InputChoiceOption::new("team", "Team").description("Unlimited"),
        ];

        column()
            .gap(px(20.0))
            .child(
                Field::new().label("Plan").child(spaced(InputChoice::new("plan")
                        .label("Plan")
                        .min_width(px(160.0))
                        .options(plans.clone())
                        .value(self.plan.clone())
                        .on_value_change(move |value, _, cx| {
                            plan.update(cx, |page, cx| {
                                page.plan = value.to_vec();
                                cx.notify();
                            })
                        }),)),
            )
            .child(
                Field::new().label("Notify me by").child(spaced(InputChoice::new("notify")
                        .label("Notify me by")
                        .multiple(true)
                        .min_width(px(160.0))
                        .options([
                            InputChoiceOption::new("email", "Email"),
                            InputChoiceOption::new("sms", "SMS"),
                            InputChoiceOption::new("push", "Push").disabled(true),
                        ])
                        .value(self.notify.clone())
                        .on_value_change(move |value, _, cx| {
                            notify.update(cx, |page, cx| {
                                page.notify = value.to_vec();
                                cx.notify();
                            })
                        }),)),
            )
            .child(
                Field::new().label("Disabled plan").child(spaced(InputChoice::new("current")
                        .label("Disabled plan")
                        .min_width(px(160.0))
                        .disabled(true)
                        .options(plans.clone())
                        .value(["team"]),)),
            )
            .child(
                Field::new().label("Current plan").hint("Change it in billing.").child(spaced(InputChoice::new("locked")
                        .label("Current plan")
                        .min_width(px(160.0))
                        .locked(true)
                        .options(plans.clone())
                        .value(["team"]),)),
            )
            .child(
                Field::new().label("Delivery").error("Choose a delivery method.").child(spaced(InputChoice::new("delivery")
                        .label("Delivery")
                        .min_width(px(160.0))
                        .options([
                            InputChoiceOption::new("std", "Standard").description("5 days"),
                            InputChoiceOption::new("fast", "Express").description("1 day"),
                        ])
                        .value(self.delivery.clone())
                        .on_value_change(move |value, _, cx| {
                            delivery.update(cx, |page, cx| {
                                page.delivery = value.to_vec();
                                cx.notify();
                            })
                        }),)),
            )
    }
}
