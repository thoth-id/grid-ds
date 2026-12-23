use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window};
use grid_gpui::{Accordion, AccordionItem};

struct WithADisabledSection {
    open: Vec<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| WithADisabledSection { open: Vec::new() }).into()
}

impl Render for WithADisabledSection {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        Accordion::new("with-a-disabled-section")
            .items([
                AccordionItem::new(
                    "billing",
                    "When am I charged?",
                    "On the first day of each month.",
                ),
                AccordionItem::new(
                    "cancel",
                    "Can I cancel?",
                    "Yes. Your plan stays active until the period ends.",
                ),
                AccordionItem::new(
                    "currencies",
                    "Invoices in other currencies",
                    "Contact sales.",
                )
                .disabled(true),
            ])
            .value(self.open.clone())
            .on_value_change(move |open, _, cx| {
                view.update(cx, |page, cx| {
                    page.open = open.to_vec();
                    cx.notify();
                })
            })
    }
}
