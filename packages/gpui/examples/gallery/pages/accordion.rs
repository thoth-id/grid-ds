use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{Accordion, AccordionItem};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        open: vec!["billing".into()],
    })
    .into()
}

struct Page {
    open: Vec<SharedString>,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();

        div().w(px(600.0)).child(
            Accordion::new("faq")
                .items([
                    AccordionItem::new(
                        "billing",
                        "When am I charged?",
                        "On the first day of each month, for the previous month.",
                    ),
                    AccordionItem::new(
                        "cancel",
                        "Can I cancel any time?",
                        "Yes. Your plan stays active until the end of the paid period.",
                    ),
                    AccordionItem::new(
                        "invoice",
                        "Where are my invoices?",
                        "Under Settings, Billing. Each one has a PDF.",
                    ),
                    AccordionItem::new("legacy", "Legacy plans", "Not available.").disabled(true),
                ])
                .value(self.open.clone())
                .on_value_change(move |value, _, cx| {
                    page.update(cx, |page, cx| {
                        page.open = value.to_vec();
                        cx.notify();
                    })
                }),
        )
    }
}
