use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Task, Window, div, prelude::*, px};
use grid_gpui::{Button, LogEntry, LogView, tokens};
use std::time::Duration;

const KEPT: usize = 500;

struct ALiveStream {
    entries: Vec<LogEntry>,
    next: usize,
    // Dropping the task stops the stream.
    stream: Option<Task<()>>,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| {
        let mut page = ALiveStream {
            entries: Vec::new(),
            next: 1,
            stream: None,
        };

        for _ in 0..8 {
            page.add();
        }

        page
    })
    .into()
}

impl ALiveStream {
    fn add(&mut self) {
        let next = self.next;

        self.entries.push(LogEntry::new(
            next.to_string(),
            format!("GET /api/items/{next} 200"),
        ));
        self.entries.drain(..self.entries.len().saturating_sub(KEPT));
        self.next += 1;
    }

    fn toggle(&mut self, cx: &mut Context<Self>) {
        if self.stream.take().is_none() {
            self.stream = Some(cx.spawn(async move |page, cx| {
                loop {
                    cx.background_executor()
                        .timer(Duration::from_millis(500))
                        .await;

                    let added = page.update(cx, |page, cx| {
                        page.add();
                        cx.notify();
                    });

                    if added.is_err() {
                        break;
                    }
                }
            }));
        }

        cx.notify();
    }
}

impl Render for ALiveStream {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let label = if self.stream.is_some() {
            "Stop"
        } else {
            "Start"
        };
        let button = Button::new("live", label)
            .on_click(cx.listener(|page, _, _, cx| page.toggle(cx)));

        div()
            .flex()
            .flex_col()
            .items_start()
            .gap(tokens::SPACE_3)
            .w_full()
            .child(button)
            .child(
                div().w_full().child(
                    LogView::new("requests")
                        .entries(self.entries.clone())
                        .height(px(220.0))
                        .label("Requests"),
                ),
            )
    }
}
