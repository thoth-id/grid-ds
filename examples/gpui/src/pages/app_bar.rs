use super::{block, column};
use gpui::{AnyView, App, Div, Window, div, prelude::*, px};
use grid_gpui::{
    ActiveTheme, AppBar, AppBarAction, Badge, IconName, List, ListRow, ListTrailing, Tone, tokens,
};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Variants", view: variants },
];

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(render, cx)
}

fn render(_window: &mut Window, cx: &mut App) -> Div {
    let phone = |height: f32| {
        div()
            .w(px(390.0))
            .h(px(height))
            .border_1()
            .border_color(cx.theme().colors.line)
            .overflow_hidden()
    };
    let orders = [
        ("Order 4821", "Central Bakery, R$ 48,90", "Delivered"),
        ("Order 4807", "Good Price Market, R$ 212,35", "On the way"),
        ("Order 4790", "Life Pharmacy, R$ 63,10", "Delivered"),
        ("Order 4752", "Napoli Pizzeria, R$ 89,00", "Delivered"),
        ("Order 4731", "Ana's Greengrocer, R$ 37,80", "Delivered"),
        ("Order 4702", "Silva Butcher, R$ 126,40", "Delivered"),
        ("Order 4688", "Largo Cafe, R$ 21,50", "Delivered"),
        ("Order 4651", "Cultura Bookstore, R$ 154,00", "Delivered"),
    ];
    let rows = orders.into_iter().enumerate().map(|(index, (title, description, status))| {
        let tone = if status == "On the way" { Tone::Warning } else { Tone::Success };

        ListRow::new(index, title)
            .description(description)
            .on_click(|_, _, _| {})
            .child(ListTrailing::new().child(Badge::new(status).tone(tone)))
    });

    div()
        .flex()
        .flex_wrap()
        .items_start()
        .gap(tokens::SPACE_4)
        .child(
            column()
                .w(px(390.0))
                .gap(tokens::SPACE_4)
                .child(phone(59.0).child(
                    AppBar::new("home", "Home")
                        .action(AppBarAction::new(IconName::Notifications, "Notifications")),
                ))
                .child(phone(59.0).child(
                    AppBar::new("order", "Order 4807 from Good Price Market with scheduled delivery")
                        .on_back(|_, _, _| {})
                        .action(AppBarAction::new(IconName::Share, "Share"))
                        .action(AppBarAction::new(IconName::MoreVert, "More options")),
                ))
                .child(
                    div()
                        .p(tokens::SPACE_4)
                        .text_color(cx.theme().colors.ink_muted)
                        .child("With a large title, the bar title fades in as the large one scrolls under the bar."),
                ),
        )
        .child(phone(370.0).child(
            AppBar::new("orders", "Orders")
                .large(true)
                .action(AppBarAction::new(IconName::Search, "Search"))
                .action(AppBarAction::new(IconName::FilterList, "Filter"))
                .child(List::new("recent").label("Recent orders").children(rows)),
        ))
}

fn variants(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(
        |_, cx| {
            let phone = |bar: AppBar| {
                div()
                    .w(px(390.0))
                    .border_1()
                    .border_color(cx.theme().colors.line)
                    .overflow_hidden()
                    .child(bar)
            };
            let order_actions = |bar: AppBar| {
                bar.on_back(|_, _, _| {})
                    .action(AppBarAction::new(IconName::Share, "Share"))
                    .action(AppBarAction::new(IconName::MoreVert, "More options"))
            };

            column()
                .gap(tokens::SPACE_6)
                .child(block(
                    "Title and action",
                    phone(
                        AppBar::new("home", "Home")
                            .action(AppBarAction::new(IconName::Notifications, "Notifications")),
                    ),
                    cx,
                ))
                .child(block(
                    "Back and actions",
                    phone(order_actions(AppBar::new("back", "Order 4807"))),
                    cx,
                ))
                .child(block(
                    "Long title",
                    phone(order_actions(AppBar::new(
                        "long",
                        "Order 4807 from Good Price Market with scheduled delivery",
                    ))),
                    cx,
                ))
                .child(block(
                    "Large title",
                    phone(
                        AppBar::new("large", "Orders")
                            .large(true)
                            .action(AppBarAction::new(IconName::Search, "Search"))
                            .action(AppBarAction::new(IconName::FilterList, "Filter")),
                    ),
                    cx,
                ))
        },
        cx,
    )
}
