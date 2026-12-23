use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{InputCombobox, InputOption, tokens};

fn accounts() -> [InputOption; 3] {
    [
        InputOption::new("itau", "Itaú checking"),
        InputOption::new("nubank", "Nubank savings"),
        InputOption::new("santander", "Santander business"),
    ]
}

fn mask(label: &str) -> String {
    format!("{} ••••", label.split(' ').next().unwrap_or_default())
}

struct MaskedValues {
    account: Option<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| MaskedValues {
        account: Some("itau".into()),
    })
    .into()
}

impl Render for MaskedValues {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputCombobox::new("private-account", accounts())
                    .label("Private account")
                    .value(self.account.clone())
                    .render_option(|option, _| mask(option.label()))
                    .render_value(|option, _| mask(option.label()))
                    .on_value_change(cx.listener(|view, value: &Option<SharedString>, _, cx| {
                        view.account = value.clone();
                        cx.notify();
                    })),
            )
    }
}
