use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{IconName, InputCombobox, InputOption, tokens};

fn accounts() -> [InputOption; 3] {
    [
        InputOption::new("itau", "Itaú checking")
            .description("Ana Souza, ends in 4821")
            .group("Banks")
            .icon(IconName::AccountBalanceWallet),
        InputOption::new("nubank", "Nubank savings")
            .description("Ana Souza, ends in 0137")
            .group("Banks")
            .icon(IconName::AccountBalanceWallet)
            .keywords(["roxinho"]),
        InputOption::new("cash", "Cash drawer")
            .group("Other")
            .icon(IconName::Paid),
    ]
}

struct GroupsAndSearchWords {
    account: Option<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| GroupsAndSearchWords {
        account: None,
    })
    .into()
}

impl Render for GroupsAndSearchWords {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputCombobox::new("account", accounts())
                    .label("Account")
                    .placeholder("Type roxinho")
                    .value(self.account.clone())
                    .on_value_change(cx.listener(|view, value: &Option<SharedString>, _, cx| {
                        view.account = value.clone();
                        cx.notify();
                    })),
            )
    }
}
