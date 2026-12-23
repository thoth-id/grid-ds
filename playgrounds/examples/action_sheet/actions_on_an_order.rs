use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*};
use grid_gpui::{ActionSheet, ActionTone, Button, IconName, SheetAction, tokens};

struct Order {
    last: &'static str,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Order { last: "nothing" }).into()
}

impl Render for Order {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let action = |label: &'static str, icon| {
            let view = view.clone();

            SheetAction::new(label).icon(icon).on_select(move |_, cx| {
                view.update(cx, |order, cx| {
                    order.last = label;
                    cx.notify();
                })
            })
        };
        let sheet = ActionSheet::new("order", "Order 4807")
            .actions([
                action("Share order", IconName::Share),
                action("Repeat order", IconName::Replay),
                action("Talk to support", IconName::SupportAgent).disabled(true),
                action("Cancel order", IconName::Delete).tone(ActionTone::Danger),
            ])
            .trigger(Button::new("order-options", "Order options"));

        div()
            .flex()
            .flex_col()
            .items_center()
            .gap(tokens::SPACE_2)
            .child(sheet)
            .child(format!("Last action: {}", self.last))
    }
}
