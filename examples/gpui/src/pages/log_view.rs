use gpui::{AnyView, App, Context, IntoElement, Render, Window, div, prelude::*, px};
use grid_gpui::{Button, LogEntry, LogView, Tone};
use std::rc::Rc;

const LINES: [(Tone, &str); 12] = [
    (Tone::Info, "Server listening on http://0.0.0.0:8080 (pid 4120)"),
    (Tone::Neutral, "GET /health 200 2ms"),
    (Tone::Neutral, "GET /api/orders?page=1 200 38ms"),
    (Tone::Success, "Connected to postgres at db.internal:5432 (pool size 10)"),
    (Tone::Neutral, "POST /api/orders 201 112ms"),
    (Tone::Warning, "POST /api/webhooks/payments 429 Too Many Requests, retry 1 of 3 in 2s"),
    (Tone::Neutral, "POST /api/webhooks/payments 200 241ms"),
    (Tone::Neutral, "GET /api/orders/1042 200 21ms"),
    (
        Tone::Danger,
        "connect ECONNREFUSED 10.0.4.17:6379 while opening the cache connection, falling back to memory",
    ),
    (Tone::Info, "Cache fallback active, entries will not be shared between instances"),
    (Tone::Neutral, "GET /api/orders?page=2 200 44ms"),
    (Tone::Neutral, "GET /api/orders?page=3 200 41ms"),
];

const START: u32 = 9 * 3600 + 41 * 60 + 2;

fn entry(index: usize) -> LogEntry {
    let (tone, text) = LINES[index % LINES.len()];

    LogEntry::new(index.to_string(), text)
        .clock(START + index as u32 * 2)
        .tone(tone)
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Page {
        big: (0..10_000).map(entry).collect(),
        entries: (0..LINES.len()).map(entry).collect(),
    })
    .into()
}

struct Page {
    big: Rc<[LogEntry]>,
    entries: Rc<[LogEntry]>,
}

impl Render for Page {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let page = cx.entity();

        div()
            .flex()
            .flex_col()
            .gap(px(16.0))
            .max_w(px(900.0))
            .child(
                LogView::new("server-log")
                    .label("Server log")
                    .entries(self.entries.clone())
                    .show_filter(true)
                    .height(px(340.0)),
            )
            .child(div().child(Button::new("append", "Add a line").on_click(move |_, _, cx| {
                page.update(cx, |page, cx| {
                    let next = page.entries.len();
                    let mut entries = page.entries.to_vec();

                    entries.push(entry(next));
                    page.entries = entries.into();
                    cx.notify();
                });
            })))
            .child(
                LogView::new("big-log")
                    .label("10,000 lines")
                    .entries(self.big.clone())
                    .height(px(200.0)),
            )
    }
}
