use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window};
use grid_gpui::{SegmentedControl, SegmentedControlItem};

struct Plan {
    billing: SharedString,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Plan {
        billing: "monthly".into(),
    })
    .into()
}

impl Render for Plan {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let plan = cx.entity();

        SegmentedControl::new("billing")
            .label("Billing")
            .items([
                SegmentedControlItem::new("monthly", "Monthly"),
                SegmentedControlItem::new("yearly", "Yearly"),
                SegmentedControlItem::new("lifetime", "Lifetime").disabled(true),
            ])
            .value(self.billing.clone())
            .on_value_change(move |value, _, cx| {
                plan.update(cx, |plan, cx| {
                    plan.billing = value.clone();
                    cx.notify();
                })
            })
    }
}
