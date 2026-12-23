use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{IconName, InputMultiSelect, InputOption, tokens};

fn accounts() -> [InputOption; 3] {
    [
        InputOption::new("itau", "Itaú checking")
            .description("Ana Souza, ends in 4821")
            .group("Banks")
            .icon(IconName::AccountBalanceWallet),
        InputOption::new("nubank", "Nubank savings")
            .description("Ana Souza, ends in 0137")
            .group("Banks")
            .icon(IconName::AccountBalanceWallet),
        InputOption::new("cash", "Cash drawer")
            .group("Other")
            .icon(IconName::Paid),
    ]
}

struct GroupsAndIcons {
    accounts: Vec<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| GroupsAndIcons {
        accounts: vec!["itau".into()],
    })
    .into()
}

impl Render for GroupsAndIcons {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputMultiSelect::new("accounts", accounts())
                    .label("Accounts")
                    .placeholder("Add accounts")
                    .value(self.accounts.clone())
                    .on_value_change(cx.listener(|view, values: &Vec<SharedString>, _, cx| {
                        view.accounts = values.clone();
                        cx.notify();
                    })),
            )
    }
}
