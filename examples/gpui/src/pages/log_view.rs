use super::{captioned, is_still, row, still};
use gpui::{
    AnyElement, AnyView, App, Context, IntoElement, Render, Task, WeakEntity, Window, div, prelude::*, px,
};
use grid_gpui::{Button, LogEntry, LogView, Tone};
use std::rc::Rc;
use std::time::Duration;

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

pub const TABS: &[super::Tab] = &[
    super::Tab { label: "Tones", view: tones },
    super::Tab { label: "Options", view: options },
];

const SAMPLE: [(Tone, &str); 6] = [
    (Tone::Info, "Server listening on http://0.0.0.0:8080 (pid 4120)"),
    (Tone::Neutral, "GET /api/orders?page=1 200 38ms"),
    (Tone::Success, "Connected to postgres at db.internal:5432 (pool size 10)"),
    (Tone::Warning, "POST /api/webhooks/payments 429 Too Many Requests, retry 1 of 3 in 2s"),
    (Tone::Danger, "connect ECONNREFUSED 10.0.4.17:6379 while opening the cache connection"),
    (Tone::Neutral, "GET /api/orders?page=2 200 44ms"),
];

/// The lines of the specimens, with a time or not and with the level labels of the app or not.
fn sample(with_time: bool, levels: Option<[&'static str; 5]>) -> Rc<[LogEntry]> {
    SAMPLE
        .iter()
        .enumerate()
        .map(|(index, (tone, text))| {
            let entry = LogEntry::new(index.to_string(), *text).tone(*tone);
            let entry = if with_time { entry.clock(START + index as u32 * 2) } else { entry };

            match levels {
                Some(levels) => entry.level(levels[*tone as usize]),
                None => entry,
            }
        })
        .collect::<Vec<_>>()
        .into()
}

fn specimen(id: &'static str, caption: &'static str, entries: Rc<[LogEntry]>) -> LogView {
    LogView::new(id).label(caption).entries(entries).height(px(300.0))
}

fn framed(log: LogView) -> AnyElement {
    div().w(px(520.0)).child(log).into_any_element()
}

fn tones(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            let caption = "Neutral, info, success, warning and danger";

            row()
                .child(captioned(caption, cx, [framed(specimen("tones", caption, sample(true, None)))]))
                .child(captioned(
                    "With the level filter",
                    cx,
                    [framed(specimen("filter", "With the level filter", sample(true, None)).show_filter(true))],
                ))
        },
        cx,
    )
}

fn options(_window: &mut Window, cx: &mut App) -> AnyView {
    still(
        |_, cx| {
            row()
                .child(captioned(
                    "Without a time",
                    cx,
                    [framed(specimen("no-time", "Without a time", sample(false, None)))],
                ))
                .child(captioned(
                    "Custom level labels",
                    cx,
                    [framed(specimen(
                        "levels",
                        "Custom level labels",
                        sample(true, Some(["debug", "note", "done", "warn", "fatal"])),
                    ))],
                ))
                .child(captioned(
                    "Not following the newest line",
                    cx,
                    [framed(specimen("no-follow", "Not following the newest line", sample(true, None)).follow(false))],
                ))
        },
        cx,
    )
}

pub fn view(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|cx| {
        // A line a second, like a running server. The task stops when the page closes.
        let stream = (!is_still()).then(|| {
            cx.spawn(async move |page: WeakEntity<Page>, cx| {
                loop {
                    cx.background_executor().timer(Duration::from_secs(1)).await;
                    let alive = page.update(cx, |page, cx| {
                        page.append(200);
                        cx.notify();
                    });
                    if alive.is_err() {
                        break;
                    }
                }
            })
        });

        Page {
            big: (0..10_000).map(entry).collect(),
            entries: (0..LINES.len()).map(entry).collect(),
            next: LINES.len(),
            _stream: stream,
        }
    })
    .into()
}

struct Page {
    big: Rc<[LogEntry]>,
    entries: Rc<[LogEntry]>,
    next: usize,
    _stream: Option<Task<()>>,
}

impl Page {
    /// Adds the next line and keeps at most `keep` lines.
    fn append(&mut self, keep: usize) {
        let mut entries = self.entries.to_vec();

        entries.push(entry(self.next));
        self.next += 1;
        let skip = entries.len().saturating_sub(keep);
        self.entries = entries.split_off(skip).into();
    }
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
            .child(div().flex().child(Button::new("append", "Add a line").on_click(move |_, _, cx| {
                page.update(cx, |page, cx| {
                    page.append(usize::MAX);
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
