use gpui::{AnyView, App, AppContext, Context, IntoElement, Render, Window};
use grid_gpui::{DownloadButton, DownloadOutcome};
use std::time::Duration;

struct Backup {
    progress: f32,
}

pub fn example(_window: &mut Window, cx: &mut App) -> AnyView {
    cx.new(|_| Backup { progress: 0.0 }).into()
}

impl Render for Backup {
    fn render(&mut self, _window: &mut Window, cx: &mut Context<Self>) -> impl IntoElement {
        let view = cx.weak_entity();

        DownloadButton::new("backup")
            .label("Back up")
            .progress(self.progress)
            .on_download(move |window, cx| {
                let view = view.clone();

                window.spawn(cx, async move |cx| {
                    for step in 0..=10 {
                        view.update(cx, |backup, cx| {
                            backup.progress = step as f32 * 10.0;
                            cx.notify();
                        })
                        .ok();
                        cx.background_executor()
                            .timer(Duration::from_millis(250))
                            .await;
                    }

                    DownloadOutcome::Saved
                })
            })
    }
}
