use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{InputOption, InputSelect, tokens};

fn currencies() -> [InputOption; 4] {
    [
        InputOption::new("brl", "Real (BRL)"),
        InputOption::new("usd", "Dollar (USD)"),
        InputOption::new("eur", "Euro (EUR)"),
        InputOption::new("gbp", "Pound (GBP)"),
    ]
}

struct PrefixAndHint {
    currency: Option<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| PrefixAndHint {
        currency: None,
    })
    .into()
}

impl Render for PrefixAndHint {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputSelect::new("currency", currencies())
                    .label("Currency")
                    .hint("Used on new invoices.")
                    .placeholder("Choose a currency")
                    .prefix("Price in")
                    .value(self.currency.clone())
                    .on_value_change(cx.listener(|view, value: &SharedString, _, cx| {
                        view.currency = Some(value.clone());
                        cx.notify();
                    })),
            )
    }
}
