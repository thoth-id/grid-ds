use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{Accordion, AccordionItem};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Types", view: types },
];

fn items(disabled: bool) -> [AccordionItem; 3] {
    [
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
        )
        .disabled(disabled),
    ]
}

struct Types {
    open: [Vec<SharedString>; 3],
}

fn types(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Types {
        open: [
            vec!["billing".into()],
            vec!["billing".into(), "cancel".into()],
            Vec::new(),
        ],
    })
    .into()
}

impl Render for Types {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();
        let open = self.open.clone();

        super::matrix(&["preview"], &["single", "multiple", "disabled"], cx, move |row, _| {
            let page = page.clone();

            div()
                .w(px(420.0))
                .child(
                    Accordion::new(("types", row))
                        .multiple(row == 1)
                        .items(items(row == 2))
                        .value(open[row].clone())
                        .on_value_change(move |value, _, cx| {
                            page.update(cx, |page, cx| {
                                page.open[row] = value.to_vec();
                                cx.notify();
                            })
                        }),
                )
                .into_any_element()
        })
    }
}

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

        div().w_full().child(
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
