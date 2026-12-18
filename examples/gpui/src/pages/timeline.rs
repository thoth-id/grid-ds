use gpui::{AnyView, App, Div, Window, div, prelude::*, px};
use grid_gpui::{IconName, Timeline, TimelineItem, TimelineStatus, StyledExt, tokens};

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    super::still(render, cx)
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
