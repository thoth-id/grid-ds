use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div, prelude::*,
    px,
};
use grid_gpui::{IconName, InputOption, InputSelect, tokens};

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

struct GroupsDescriptionsAndIcons {
    account: Option<SharedString>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| GroupsDescriptionsAndIcons {
        account: Some("nubank".into()),
    })
    .into()
}

impl Render for GroupsDescriptionsAndIcons {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        div()
            .flex()
            .flex_col()
            .gap(tokens::SPACE_4)
            .w(px(280.0))
            .child(
                InputSelect::new("account", accounts())
                    .label("Account")
                    .value(self.account.clone())
                    .on_value_change(cx.listener(|view, value: &SharedString, _, cx| {
                        view.account = Some(value.clone());
                        cx.notify();
                    })),
            )
    }
}
