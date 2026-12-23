use super::{matrix, still};
use gpui::{AnyElement, AnyView, App, Div, Window, div, prelude::*, px};
use grid_gpui::{IconName, Timeline, TimelineItem, TimelineStatus, StyledExt, tokens};

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Status", view: status },
    super::Tab { label: "Items", view: items },
];

fn timeline(id: (&'static str, usize), compact: bool, items: Vec<TimelineItem>, max_items: Option<usize>) -> AnyElement {
    let timeline = Timeline::new(id).label("History").compact(compact).items(items);

    div()
        .w(px(320.0))
        .child(match max_items {
            Some(max_items) => timeline.max_items(max_items),
            None => timeline,
        })
        .into_any_element()
}

fn status(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(
                &["regular", "compact"],
                &["default", "current", "success", "warning", "danger"],
                cx,
                |row, column| {
                    let item = TimelineItem::new("Payment confirmed")
                        .description("Pix of R$ 1,280.00 received.")
                        .time("13 Nov, 16:05")
                        .icon(IconName::Check);
                    let item = match row {
                        1 => item.status(TimelineStatus::Current),
                        2 => item.status(TimelineStatus::Success),
                        3 => item.status(TimelineStatus::Warning),
                        4 => item.status(TimelineStatus::Danger),
                        _ => item,
                    };

                    timeline(("status", row * 2 + column), column == 1, vec![item], None)
                },
            )
        },
        cx,
    )
}

fn items(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            matrix(&["regular", "compact"], &["all items", "first 3"], cx, |row, column| {
                timeline(("items", row * 2 + column), column == 1, order(), (row == 1).then_some(3))
            })
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    still(render, cx)
}

fn order() -> Vec<TimelineItem> {
    vec![
        TimelineItem::new("Order on its way")
            .description("Left the distribution center in Campinas.")
            .time("14 Nov, 08:42")
            .icon(IconName::LocalShipping)
            .status(TimelineStatus::Current),
        TimelineItem::new("Payment confirmed")
            .description("Pix of R$ 1,280.00 received from Marina Souza.")
            .time("13 Nov, 16:05")
            .icon(IconName::Check)
            .status(TimelineStatus::Success),
        TimelineItem::new("Card charge attempt")
            .description("Card ending 4821 declined by the issuer.")
            .time("13 Nov, 15:58")
            .icon(IconName::Close)
            .status(TimelineStatus::Danger),
        TimelineItem::new("Delivery address changed")
            .description("Rua das Acácias, 120, Campinas, SP.")
            .time("13 Nov, 15:40")
            .icon(IconName::Edit),
        TimelineItem::new("Order created")
            .time("13 Nov, 15:32")
            .icon(IconName::Add),
    ]
}

fn render(_window: &mut Window, _cx: &mut App) -> Div {
    let heading = |text: &'static str| div().pb(px(16.0)).text_style(tokens::TEXT_H3).child(text);

    div().flex().gap(px(32.0)).max_w(px(900.0)).children([
        div()
            .flex()
            .flex_col()
            .flex_1()
            .child(heading("Order PED-4821"))
            .child(Timeline::new("order").label("Order history").items(order()).max_items(3)),
        div()
            .flex()
            .flex_col()
            .flex_1()
            .child(heading("Compact"))
            .child(Timeline::new("compact").label("Compact history").compact(true).items(order())),
    ])
}
