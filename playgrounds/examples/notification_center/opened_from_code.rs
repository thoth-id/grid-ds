use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Button, NotificationCenter, NotificationItem, OpenHandle};
use std::time::{SystemTime, UNIX_EPOCH};

struct OpenedFromCode {
    center: OpenHandle,
    items: Vec<NotificationItem>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let center = OpenHandle::new(cx);
    let time = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_or(0, |elapsed| elapsed.as_secs() as i64 - 60);
    let items = vec![NotificationItem::new("1", "Export finished", time)];

    cx.new(|_| OpenedFromCode { center, items }).into()
}

impl OpenedFromCode {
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

impl Render for OpenedFromCode {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let center = self.center.clone();
        let view = cx.entity();
        let (unread, all, selected) = (view.clone(), view.clone(), view.clone());
        let notifications = NotificationCenter::new("from-code")
            .items(self.items.clone())
            .handle(&self.center)
            .on_read(move |id, _, cx| view.update(cx, |view, cx| view.mark(Some(id), true, cx)))
            .on_unread(move |id, _, cx| {
                unread.update(cx, |view, cx| view.mark(Some(id), false, cx))
            })
            .on_read_all(move |_, cx| all.update(cx, |view, cx| view.mark(None, true, cx)))
            .on_select(move |item, _, cx| {
                selected.update(cx, |view, cx| view.mark(Some(item.id()), true, cx))
            });

        div()
            .flex()
            .items_center()
            .gap(px(24.0))
            .child(notifications)
            .child(
                Button::new("show", "Show notifications")
                    .on_click(move |_, window, cx| center.open(window, cx)),
            )
    }
}
