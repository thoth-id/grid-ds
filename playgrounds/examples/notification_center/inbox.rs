use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};
use grid_gpui::{IconName, NotificationCenter, NotificationItem, Tone};
use std::time::{SystemTime, UNIX_EPOCH};

struct Inbox {
    items: Vec<NotificationItem>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_or(0, |elapsed| elapsed.as_secs() as i64);
    let items = vec![
        NotificationItem::new("1", "Order #4821 shipped", now - 6 * 60)
            .icon(IconName::LocalShipping)
            .body("The package arrives by Thursday."),
        NotificationItem::new("2", "Payment declined", now - 42 * 60)
            .icon(IconName::Error)
            .tone(Tone::Danger)
            .body("Update the payment method."),
        NotificationItem::new("3", "Report ready", now - 3 * 86_400)
            .icon(IconName::Description)
            .read(true)
            .body("The November sales report is ready."),
    ];

    cx.new(|_| Inbox { items }).into()
}

impl Inbox {
    /// Marks one notification, or all of them without an id.
    fn mark(&mut self, id: Option<&str>, read: bool, cx: &mut Context<Self>) {
        for item in &mut self.items {
            if id.is_none_or(|id| item.id().as_ref() == id) {
                *item = item.clone().read(read);
            }
        }

        cx.notify();
    }
}

impl Render for Inbox {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let (unread, all, selected) = (view.clone(), view.clone(), view.clone());

        NotificationCenter::new("inbox")
            .items(self.items.clone())
            .on_read(move |id, _, cx| view.update(cx, |view, cx| view.mark(Some(id), true, cx)))
            .on_unread(move |id, _, cx| {
                unread.update(cx, |view, cx| view.mark(Some(id), false, cx))
            })
            .on_read_all(move |_, cx| all.update(cx, |view, cx| view.mark(None, true, cx)))
            .on_select(move |item, _, cx| {
                selected.update(cx, |view, cx| view.mark(Some(item.id()), true, cx))
            })
    }
}
