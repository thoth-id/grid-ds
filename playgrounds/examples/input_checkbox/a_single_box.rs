use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{InputCheckbox, tokens};

struct ASingleBox {
    invoices: bool,
    terms: bool,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| ASingleBox {
        invoices: true,
        terms: false,
    })
    .into()
}

impl Render for ASingleBox {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let invoices_view = cx.entity();
        let terms_view = cx.entity();

        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputCheckbox::new("invoices")
                    .label("Email me the invoices")
                    .checked(self.invoices)
                    .on_checked_change(move |checked, _, cx| {
                        invoices_view.update(cx, |view, cx| {
                            view.invoices = checked;
                            cx.notify();
                        });
                    }),
            )
            .child(
                InputCheckbox::new("terms")
                    .label("Accept the terms")
                    .checked(self.terms)
                    .on_checked_change(move |checked, _, cx| {
                        terms_view.update(cx, |view, cx| {
                            view.terms = checked;
                            cx.notify();
                        });
                    }),
            )
    }
}
