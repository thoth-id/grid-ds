use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window};
use grid_gpui::{Accordion, AccordionItem};

struct OneOpenAtATime {
    open: Vec<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| OneOpenAtATime {
        open: vec!["billing".into()],
    })
    .into()
}

impl Render for OneOpenAtATime {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();

        Accordion::new("one-open-at-a-time")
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
                    "refunds",
                    "Do you offer refunds?",
                    "Within 14 days of the first payment.",
                ),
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
