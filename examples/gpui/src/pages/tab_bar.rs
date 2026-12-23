use super::{block, column, still};
use gpui::{
    AnyView, App, AppContext, Context, IntoElement, Render, SharedString, Window, div,
    prelude::*, px,
};
use grid_gpui::{ActiveTheme, IconName, TabBar, TabBarItem, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Items", view: items },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        first: "home".into(),
        second: "wallet".into(),
    })
    .into()
}

struct Page {
    first: SharedString,
    second: SharedString,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let colors = cx.theme().colors.clone();
        let phone = |title: &str, hint: &'static str, bar: TabBar| {
            div()
                .flex()
                .flex_col()
                .w(px(390.0))
                .h(px(268.0))
                .border_1()
                .border_color(colors.line)
                .overflow_hidden()
                .child(
                    div()
                        .flex_1()
                        .p(tokens::SPACE_4)
                        .child(
                            div()
                                .mb(px(4.0))
                                .text_size(px(18.0))
                                .font_weight(gpui::FontWeight::SEMIBOLD)
                                .child(title.to_string()),
                        )
                        .child(div().text_color(colors.ink_muted).child(hint)),
                )
                .child(bar)
        };
        let title = |value: &SharedString, items: &[(&'static str, &'static str)]| {
            items
                .iter()
                .find(|(id, _)| value.as_ref() == *id)
                .map_or("", |(_, label)| *label)
                .to_string()
        };
        let first_titles = [("home", "Home"), ("orders", "Orders"), ("profile", "Profile")];
        let second_titles = [
            ("home", "Home"),
            ("orders", "Orders"),
            ("wallet", "Wallet"),
            ("help", "Help"),
            ("profile", "Profile"),
        ];

        div()
            .flex()
            .flex_wrap()
            .gap(tokens::SPACE_4)
            .child(phone(
                &title(&self.first, &first_titles),
                "Your orders and offers near you.",
                TabBar::new("first")
                    .items([
                        TabBarItem::new("home", "Home", IconName::Home),
                        TabBarItem::new("orders", "Orders", IconName::ReceiptLong)
                            .badge(3)
                            .badge_label("3 new orders"),
                        TabBarItem::new("profile", "Profile", IconName::Person),
                    ])
                    .value(self.first.clone())
                    .on_value_change(cx.listener(|page, value: &SharedString, _, cx| {
                        page.first = value.clone();
                        cx.notify();
                    })),
            ))
            .child(phone(
                &title(&self.second, &second_titles),
                "Balance, cards and statement.",
                TabBar::new("second")
                    .items([
                        TabBarItem::new("home", "Home", IconName::Home),
                        TabBarItem::new("orders", "Orders", IconName::ReceiptLong).badge(120),
                        TabBarItem::new("wallet", "Wallet", IconName::AccountBalanceWallet),
                        TabBarItem::new("help", "Help", IconName::Help),
                        TabBarItem::new("profile", "Profile", IconName::Person),
                    ])
                    .value(self.second.clone())
                    .on_value_change(cx.listener(|page, value: &SharedString, _, cx| {
                        page.second = value.clone();
                        cx.notify();
                    })),
            ))
    }
}

fn items(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let home = || TabBarItem::new("home", "Home", IconName::Home);
            let orders = || TabBarItem::new("orders", "Orders", IconName::ReceiptLong);
            let wallet = || TabBarItem::new("wallet", "Wallet", IconName::AccountBalanceWallet);
            let help = || TabBarItem::new("help", "Help", IconName::Help);
            let profile = || TabBarItem::new("profile", "Profile", IconName::Person);
            let bar = |label: &'static str, items: Vec<TabBarItem>| {
                block(
                    label,
                    div()
                        .w(px(390.0))
                        .border_1()
                        .border_color(cx.theme().colors.line)
                        .overflow_hidden()
                        .child(TabBar::new(label).label(label).items(items).value("home")),
                    cx,
                )
            };

            column()
                .gap(tokens::SPACE_6)
                .child(bar("Three items", vec![home(), orders(), profile()]))
                .child(bar(
                    "Five items",
                    vec![home(), orders(), wallet(), help(), profile()],
                ))
                .child(bar(
                    "Badges",
                    vec![
                        home(),
                        orders().badge(3).badge_label("3 new orders"),
                        wallet().badge(120),
                        profile(),
                    ],
                ))
                .child(bar(
                    "Disabled",
                    vec![home(), orders(), wallet().disabled(true), profile()],
                ))
        },
        cx,
    )
}
