use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window, prelude::*};
use grid_gpui::{NotificationCenter, NotificationItem};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

const DAY: i64 = 86_400;

struct LoadingMore {
    items: Vec<NotificationItem>,
    loading: bool,
    now: i64,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_or(0, |elapsed| elapsed.as_secs() as i64);
    let items = vec![
        NotificationItem::new("1", "Invitation accepted", now - DAY).read(true),
        NotificationItem::new("2", "Report ready", now - 2 * DAY).read(true),
    ];

    cx.new(|_| LoadingMore {
        items,
        loading: false,
        now,
    })
    .into()
}

impl LoadingMore {
    /// Marks one notification, or all of them without an id.
    fn mark(&mut self, id: Option<&str>, read: bool, cx: &mut Context<Self>) {
        for item in &mut self.items {
            if id.is_none_or(|id| item.id().as_ref() == id) {
                *item = item.clone().read(read);
            }
        }

        cx.notify();
    }

    fn load_more(&mut self, cx: &mut Context<Self>) {
        self.loading = true;
        cx.notify();
        cx.spawn(async move |this, cx| {
            cx.background_executor()
                .timer(Duration::from_millis(800))
                .await;
            this.update(cx, |view, cx| {
                let older = [("3", "Invoice paid", 8), ("4", "Plan renewed", 9)];

                view.items.extend(older.map(|(id, title, days)| {
                    NotificationItem::new(id, title, view.now - days * DAY).read(true)
                }));
                view.loading = false;
                cx.notify();
            })
            .ok();
        })
        .detach();
    }
}

impl Render for LoadingMore {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.entity();
        let has_more = self.items.len() == 2;
        let load = view.clone();
        let (unread, all, selected) = (view.clone(), view.clone(), view.clone());

        NotificationCenter::new("loading-more")
            .items(self.items.clone())
            .loading(self.loading)
            .on_read(move |id, _, cx| view.update(cx, |view, cx| view.mark(Some(id), true, cx)))
            .on_unread(move |id, _, cx| {
                unread.update(cx, |view, cx| view.mark(Some(id), false, cx))
            })
            .on_read_all(move |_, cx| all.update(cx, |view, cx| view.mark(None, true, cx)))
            .on_select(move |item, _, cx| {
                selected.update(cx, |view, cx| view.mark(Some(item.id()), true, cx))
            })
            .when(has_more, |center| {
                center.on_load_more(move |_, cx| load.update(cx, |view, cx| view.load_more(cx)))
            })
    }
}
